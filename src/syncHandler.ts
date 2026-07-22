import { ElasticsearchClientInterface } from './elasticsearchClient';
import { logger } from './logger';
import { MetadataChangeEvent } from './types';

export interface SyncHandlerState {
  lastProcessedEventTimestamp: string | null;
  errorCount: number;
}

export function createSyncHandler(
  esClient: ElasticsearchClientInterface,
  state: SyncHandlerState
) {
  return async function handleMetadataChange(event: MetadataChangeEvent): Promise<void> {
    const { action, payload, timestamp } = event;

    logger.info('Processing metadata change event', {
      action,
      documentId: payload.id,
      timestamp,
    });

    try {
      switch (action) {
        case 'create':
          await esClient.indexDocument(payload.id, payload);
          break;

        case 'update':
          await esClient.updateDocument(payload.id, payload);
          break;

        case 'delete':
          await esClient.deleteDocument(payload.id);
          break;

        default:
          logger.warn('Unknown action type', { action });
          return;
      }

      state.lastProcessedEventTimestamp = timestamp;

      logger.info('Metadata change event processed successfully', {
        action,
        documentId: payload.id,
        processingTime: Date.now() - new Date(timestamp).getTime(),
      });
    } catch (error) {
      state.errorCount++;
      logger.error('Failed to process metadata change event', {
        action,
        documentId: payload.id,
        error,
        errorCount: state.errorCount,
      });
      throw error;
    }
  };
}
