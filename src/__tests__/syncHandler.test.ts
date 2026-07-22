import { createSyncHandler, SyncHandlerState } from '../syncHandler';
import { ElasticsearchClientInterface } from '../elasticsearchClient';
import { MetadataChangeEvent, MetadataPayload } from '../types';

// Mock the logger
jest.mock('../logger', () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

describe('Sync Handler', () => {
  let mockEsClient: jest.Mocked<ElasticsearchClientInterface>;
  let state: SyncHandlerState;
  let handleMetadataChange: (event: MetadataChangeEvent) => Promise<void>;

  const samplePayload: MetadataPayload = {
    id: 'doc-123',
    title: 'Test Document',
    tags: ['tag1', 'tag2'],
    author: 'John Doe',
    createdAt: '2024-01-15T10:00:00.000Z',
    updatedAt: '2024-01-15T10:00:00.000Z',
  };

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

    handleMetadataChange = createSyncHandler(mockEsClient, state);
  });

  describe('create action', () => {
    it('should index document when action is create', async () => {
      const event: MetadataChangeEvent = {
        action: 'create',
        payload: samplePayload,
        timestamp: '2024-01-15T10:30:00.000Z',
      };

      mockEsClient.indexDocument.mockResolvedValue();

      await handleMetadataChange(event);

      expect(mockEsClient.indexDocument).toHaveBeenCalledWith('doc-123', samplePayload);
      expect(state.lastProcessedEventTimestamp).toBe('2024-01-15T10:30:00.000Z');
      expect(state.errorCount).toBe(0);
    });

    it('should increment error count when indexDocument fails', async () => {
      const event: MetadataChangeEvent = {
        action: 'create',
        payload: samplePayload,
        timestamp: '2024-01-15T10:30:00.000Z',
      };

      mockEsClient.indexDocument.mockRejectedValue(new Error('Index failed'));

      await expect(handleMetadataChange(event)).rejects.toThrow('Index failed');
      expect(state.errorCount).toBe(1);
      expect(state.lastProcessedEventTimestamp).toBeNull();
    });
  });

  describe('update action', () => {
    it('should update document when action is update', async () => {
      const event: MetadataChangeEvent = {
        action: 'update',
        payload: samplePayload,
        timestamp: '2024-01-15T11:00:00.000Z',
      };

      mockEsClient.updateDocument.mockResolvedValue();

      await handleMetadataChange(event);

      expect(mockEsClient.updateDocument).toHaveBeenCalledWith('doc-123', samplePayload);
      expect(state.lastProcessedEventTimestamp).toBe('2024-01-15T11:00:00.000Z');
    });

    it('should increment error count when updateDocument fails', async () => {
      const event: MetadataChangeEvent = {
        action: 'update',
        payload: samplePayload,
        timestamp: '2024-01-15T11:00:00.000Z',
      };

      mockEsClient.updateDocument.mockRejectedValue(new Error('Update failed'));

      await expect(handleMetadataChange(event)).rejects.toThrow('Update failed');
      expect(state.errorCount).toBe(1);
    });
  });

  describe('delete action', () => {
    it('should delete document when action is delete', async () => {
      const event: MetadataChangeEvent = {
        action: 'delete',
        payload: samplePayload,
        timestamp: '2024-01-15T12:00:00.000Z',
      };

      mockEsClient.deleteDocument.mockResolvedValue();

      await handleMetadataChange(event);

      expect(mockEsClient.deleteDocument).toHaveBeenCalledWith('doc-123');
      expect(state.lastProcessedEventTimestamp).toBe('2024-01-15T12:00:00.000Z');
    });

    it('should increment error count when deleteDocument fails', async () => {
      const event: MetadataChangeEvent = {
        action: 'delete',
        payload: samplePayload,
        timestamp: '2024-01-15T12:00:00.000Z',
      };

      mockEsClient.deleteDocument.mockRejectedValue(new Error('Delete failed'));

      await expect(handleMetadataChange(event)).rejects.toThrow('Delete failed');
      expect(state.errorCount).toBe(1);
    });
  });

  describe('multiple events', () => {
    it('should accumulate error count across multiple failures', async () => {
      mockEsClient.indexDocument.mockRejectedValue(new Error('Failed'));

      const event: MetadataChangeEvent = {
        action: 'create',
        payload: samplePayload,
        timestamp: '2024-01-15T10:30:00.000Z',
      };

      await expect(handleMetadataChange(event)).rejects.toThrow();
      await expect(handleMetadataChange(event)).rejects.toThrow();
      await expect(handleMetadataChange(event)).rejects.toThrow();

      expect(state.errorCount).toBe(3);
    });

    it('should update lastProcessedEventTimestamp with latest successful event', async () => {
      mockEsClient.indexDocument.mockResolvedValue();

      const event1: MetadataChangeEvent = {
        action: 'create',
        payload: samplePayload,
        timestamp: '2024-01-15T10:00:00.000Z',
      };

      const event2: MetadataChangeEvent = {
        action: 'create',
        payload: { ...samplePayload, id: 'doc-456' },
        timestamp: '2024-01-15T11:00:00.000Z',
      };

      await handleMetadataChange(event1);
      expect(state.lastProcessedEventTimestamp).toBe('2024-01-15T10:00:00.000Z');

      await handleMetadataChange(event2);
      expect(state.lastProcessedEventTimestamp).toBe('2024-01-15T11:00:00.000Z');
    });
  });
});
