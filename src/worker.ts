import dotenv from 'dotenv';

// Load environment variables first
dotenv.config();

import { loadConfig } from './config';
import { logger } from './logger';
import { createElasticsearchClient, ElasticsearchClientInterface } from './elasticsearchClient';
import { metadataEventBus, METADATA_CHANGE_EVENT } from './eventBus';
import { createSyncHandler, SyncHandlerState } from './syncHandler';
import { createHealthServer } from './healthServer';

const config = loadConfig();

const workerState: SyncHandlerState = {
  lastProcessedEventTimestamp: null,
  errorCount: 0,
};

let esClient: ElasticsearchClientInterface;

async function startWorker(): Promise<void> {
  logger.info('Starting Metadata Sync Worker', {
    elasticsearchUrl: config.elasticsearchUrl,
    elasticsearchIndex: config.elasticsearchIndex,
    workerPort: config.workerPort,
    nodeEnv: config.nodeEnv,
  });

  // Initialize Elasticsearch client
  esClient = createElasticsearchClient();

  // Check Elasticsearch connectivity
  const isConnected = await esClient.ping();
  if (!isConnected) {
    logger.warn('Elasticsearch is not reachable at startup. Worker will continue and retry on events.');
  } else {
    logger.info('Elasticsearch connection established');
  }

  // Create sync handler
  const handleMetadataChange = createSyncHandler(esClient, workerState);

  // Subscribe to metadata change events
  metadataEventBus.on(METADATA_CHANGE_EVENT, async (event) => {
    try {
      await handleMetadataChange(event);
    } catch (error) {
      logger.error('Error handling metadata change event', { error });
    }
  });

  logger.info('Subscribed to metadata change events');

  // Start health check server
  const startTime = Date.now();
  const healthServer = createHealthServer({
    port: config.workerPort,
    esClient,
    state: workerState,
    startTime,
  });

  healthServer.start();

  logger.info('Metadata Sync Worker started successfully');
}

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// Start the worker
startWorker().catch((error) => {
  logger.error('Failed to start worker', { error });
  process.exit(1);
});

// Export for testing
export { workerState, esClient, metadataEventBus, METADATA_CHANGE_EVENT };
