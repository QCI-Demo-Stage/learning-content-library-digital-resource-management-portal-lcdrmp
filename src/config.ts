import dotenv from 'dotenv';

dotenv.config();

export interface Config {
  elasticsearchUrl: string;
  elasticsearchIndex: string;
  workerPort: number;
  logLevel: string;
  nodeEnv: string;
}

export function loadConfig(): Config {
  return {
    elasticsearchUrl: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
    elasticsearchIndex: process.env.ELASTICSEARCH_INDEX || 'metadata',
    workerPort: parseInt(process.env.WORKER_PORT || '3001', 10),
    logLevel: process.env.LOG_LEVEL || 'info',
    nodeEnv: process.env.NODE_ENV || 'development',
  };
}
