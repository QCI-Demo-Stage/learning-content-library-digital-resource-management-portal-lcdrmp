import request from 'supertest';
import { createHealthServer } from '../healthServer';
import { ElasticsearchClientInterface } from '../elasticsearchClient';
import { SyncHandlerState } from '../syncHandler';

// Mock the logger to prevent console output during tests
jest.mock('../logger', () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

describe('Health Server', () => {
  let mockEsClient: jest.Mocked<ElasticsearchClientInterface>;
  let state: SyncHandlerState;

  beforeEach(() => {
    mockEsClient = {
      ping: jest.fn(),
      indexDocument: jest.fn(),
      updateDocument: jest.fn(),
      deleteDocument: jest.fn(),
    };

    state = {
      lastProcessedEventTimestamp: null,
      errorCount: 0,
    };
  });

  describe('GET /health', () => {
    it('should return healthy status when Elasticsearch is connected and no errors', async () => {
      mockEsClient.ping.mockResolvedValue(true);

      const { app } = createHealthServer({
        port: 3001,
        esClient: mockEsClient,
        state,
        startTime: Date.now() - 5000,
      });

      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
      expect(response.body.elasticsearchConnected).toBe(true);
      expect(response.body.errorCount).toBe(0);
      expect(response.body.uptime).toBeGreaterThanOrEqual(5);
      expect(response.body.lastProcessedEventTimestamp).toBeNull();
    });

    it('should return degraded status when there are errors but Elasticsearch is connected', async () => {
      mockEsClient.ping.mockResolvedValue(true);
      state.errorCount = 3;
      state.lastProcessedEventTimestamp = '2024-01-15T10:30:00.000Z';

      const { app } = createHealthServer({
        port: 3001,
        esClient: mockEsClient,
        state,
        startTime: Date.now() - 10000,
      });

      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('degraded');
      expect(response.body.elasticsearchConnected).toBe(true);
      expect(response.body.errorCount).toBe(3);
      expect(response.body.lastProcessedEventTimestamp).toBe('2024-01-15T10:30:00.000Z');
    });

    it('should return unhealthy status when Elasticsearch is not connected', async () => {
      mockEsClient.ping.mockResolvedValue(false);

      const { app } = createHealthServer({
        port: 3001,
        esClient: mockEsClient,
        state,
        startTime: Date.now(),
      });

      const response = await request(app).get('/health');

      expect(response.status).toBe(503);
      expect(response.body.status).toBe('unhealthy');
      expect(response.body.elasticsearchConnected).toBe(false);
    });

    it('should return unhealthy status when Elasticsearch ping throws an error', async () => {
      mockEsClient.ping.mockRejectedValue(new Error('Connection refused'));

      const { app } = createHealthServer({
        port: 3001,
        esClient: mockEsClient,
        state,
        startTime: Date.now(),
      });

      const response = await request(app).get('/health');

      expect(response.status).toBe(503);
      expect(response.body.status).toBe('unhealthy');
      expect(response.body.elasticsearchConnected).toBe(false);
    });

    it('should include correct uptime in response', async () => {
      mockEsClient.ping.mockResolvedValue(true);
      const startTime = Date.now() - 120000; // 120 seconds ago

      const { app } = createHealthServer({
        port: 3001,
        esClient: mockEsClient,
        state,
        startTime,
      });

      const response = await request(app).get('/health');

      expect(response.body.uptime).toBeGreaterThanOrEqual(119);
      expect(response.body.uptime).toBeLessThanOrEqual(121);
    });
  });
});
