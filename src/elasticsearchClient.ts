import { Client } from '@elastic/elasticsearch';
import { loadConfig } from './config';
import { logger } from './logger';
import { MetadataPayload } from './types';

const config = loadConfig();

export interface ElasticsearchClientInterface {
  ping(): Promise<boolean>;
  indexDocument(id: string, document: MetadataPayload): Promise<void>;
  updateDocument(id: string, document: Partial<MetadataPayload>): Promise<void>;
  deleteDocument(id: string): Promise<void>;
}

export function createElasticsearchClient(): ElasticsearchClientInterface {
  const client = new Client({
    node: config.elasticsearchUrl,
  });

  const indexName = config.elasticsearchIndex;

  return {
    async ping(): Promise<boolean> {
      try {
        const result = await client.ping();
        return result !== false;
      } catch (error) {
        logger.error('Elasticsearch ping failed', { error });
        return false;
      }
    },

    async indexDocument(id: string, document: MetadataPayload): Promise<void> {
      const mappedDocument = {
        title: document.title,
        tags: document.tags,
        author: document.author,
        createdAt: document.createdAt || new Date().toISOString(),
        updatedAt: document.updatedAt || new Date().toISOString(),
      };

      await client.index({
        index: indexName,
        id,
        document: mappedDocument,
        refresh: true,
      });

      logger.info('Document indexed', { id, index: indexName });
    },

    async updateDocument(id: string, document: Partial<MetadataPayload>): Promise<void> {
      const mappedDocument: Record<string, unknown> = {};
      
      if (document.title !== undefined) mappedDocument.title = document.title;
      if (document.tags !== undefined) mappedDocument.tags = document.tags;
      if (document.author !== undefined) mappedDocument.author = document.author;
      mappedDocument.updatedAt = document.updatedAt || new Date().toISOString();

      await client.update({
        index: indexName,
        id,
        doc: mappedDocument,
        refresh: true,
      });

      logger.info('Document updated', { id, index: indexName });
    },

    async deleteDocument(id: string): Promise<void> {
      await client.delete({
        index: indexName,
        id,
        refresh: true,
      });

      logger.info('Document deleted', { id, index: indexName });
    },
  };
}
