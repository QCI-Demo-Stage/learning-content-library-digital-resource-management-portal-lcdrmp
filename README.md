# Learning Content Library & Digital Resource Management Portal (LCDRMP)

## Metadata to Search Index Sync Worker

A background worker service that listens to metadata change events, transforms records, and syncs them to an Elasticsearch cluster for search indexing. The worker guarantees eventual consistency with ≤2-second latency and exposes health-check endpoints for observability.

## Features

- **Event-driven synchronization**: Subscribes to internal metadata change events
- **Elasticsearch integration**: Uses `@elastic/elasticsearch` client for indexing
- **CRUD operations**: Handles create, update, and delete actions
- **Health monitoring**: Exposes GET `/health` endpoint with status information
- **Graceful shutdown**: Handles SIGTERM and SIGINT signals

## Installation

```bash
npm install
```

## Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `ELASTICSEARCH_URL` | Elasticsearch cluster URL | `http://localhost:9200` |
| `ELASTICSEARCH_INDEX` | Index name for metadata | `metadata` |
| `WORKER_PORT` | Port for health check server | `3001` |
| `LOG_LEVEL` | Winston log level | `info` |
| `NODE_ENV` | Node environment | `development` |

## Usage

### Development

```bash
npm run worker
```

### Production

```bash
npm run build
npm start
```

## Health Check Endpoint

**GET /health**

Returns JSON with worker status:

```json
{
  "status": "healthy",
  "uptime": 120,
  "lastProcessedEventTimestamp": "2024-01-15T10:30:00.000Z",
  "errorCount": 0,
  "elasticsearchConnected": true
}
```

Status values:
- `healthy`: All systems operational
- `degraded`: Operational but errors have occurred
- `unhealthy`: Critical issues (Elasticsearch disconnected)

## Testing

```bash
npm test
npm run test:coverage
```

## Architecture

```
src/
├── worker.ts           # Main entry point
├── config.ts           # Environment configuration
├── logger.ts           # Winston logger setup
├── types.ts            # TypeScript interfaces
├── eventBus.ts         # Event emitter for metadata changes
├── elasticsearchClient.ts  # ES client wrapper
├── syncHandler.ts      # Event processing logic
├── healthServer.ts     # Express health endpoint
└── __tests__/          # Jest test files
```

## API

### Event Payload

```typescript
interface MetadataChangeEvent {
  action: 'create' | 'update' | 'delete';
  payload: {
    id: string;
    title: string;
    tags: string[];
    author: string;
    createdAt?: string;
    updatedAt?: string;
  };
  timestamp: string;
}
```

### Emitting Events

```typescript
import { metadataEventBus, METADATA_CHANGE_EVENT } from './eventBus';

metadataEventBus.emit(METADATA_CHANGE_EVENT, {
  action: 'create',
  payload: {
    id: 'doc-123',
    title: 'My Document',
    tags: ['tutorial', 'guide'],
    author: 'John Doe',
  },
  timestamp: new Date().toISOString(),
});
```

## License

ISC
