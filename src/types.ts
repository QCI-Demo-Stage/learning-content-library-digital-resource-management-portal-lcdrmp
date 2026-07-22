export type MetadataAction = 'create' | 'update' | 'delete';

export interface MetadataPayload {
  id: string;
  title: string;
  tags: string[];
  author: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MetadataChangeEvent {
  action: MetadataAction;
  payload: MetadataPayload;
  timestamp: string;
}

export interface WorkerHealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  uptime: number;
  lastProcessedEventTimestamp: string | null;
  errorCount: number;
  elasticsearchConnected: boolean;
}
