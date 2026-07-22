import express, { Express, Request, Response } from 'express';
import { Server } from 'http';
import { ElasticsearchClientInterface } from './elasticsearchClient';
import { logger } from './logger';
import { WorkerHealthStatus } from './types';
import { SyncHandlerState } from './syncHandler';

export interface HealthServerConfig {
  port: number;
  esClient: ElasticsearchClientInterface;
  state: SyncHandlerState;
  startTime: number;
}

export function createHealthServer(config: HealthServerConfig): { app: Express; start: () => Server } {
  const { port, esClient, state, startTime } = config;
  const app = express();

  app.get('/health', async (_req: Request, res: Response) => {
    let elasticsearchConnected = false;

    try {
      elasticsearchConnected = await esClient.ping();
    } catch {
      elasticsearchConnected = false;
    }

    const uptime = Math.floor((Date.now() - startTime) / 1000);
    
    let status: WorkerHealthStatus['status'] = 'healthy';
    if (!elasticsearchConnected) {
      status = 'unhealthy';
    } else if (state.errorCount > 0) {
      status = 'degraded';
    }

    const healthStatus: WorkerHealthStatus = {
      status,
      uptime,
      lastProcessedEventTimestamp: state.lastProcessedEventTimestamp,
      errorCount: state.errorCount,
      elasticsearchConnected,
    };

    const httpStatus = status === 'healthy' ? 200 : status === 'degraded' ? 200 : 503;

    res.status(httpStatus).json(healthStatus);
  });

  return {
    app,
    start: () => {
      const server = app.listen(port, () => {
        logger.info(`Health check server listening on port ${port}`);
      });
      return server;
    },
  };
}
