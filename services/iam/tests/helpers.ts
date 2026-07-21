import type { AppConfig } from '../src/config';
import { createApp } from '../src/app';
import { createLogger } from '../src/utils/logger';
import { MemoryRbacRepository } from '../src/repositories/memory.repository';

export async function buildTestApp() {
  const config: AppConfig = {
    NODE_ENV: 'test',
    PORT: 3002,
    LOG_LEVEL: 'error',
    RBAC_STORE: 'memory',
    DATABASE_URL: undefined,
    RBAC_AUTO_MIGRATE: false,
    RATE_LIMIT_WINDOW_MS: 60_000,
    RATE_LIMIT_MAX: 10_000,
    CORS_ORIGINS: 'http://localhost:3000',
    REQUIRE_ACTOR_HEADER: false,
    corsOrigins: ['http://localhost:3000'],
  };

  const repository = new MemoryRbacRepository();
  await repository.seedSystemCatalog();
  const logger = createLogger('error');
  const services = createApp(config, repository, logger);
  return services;
}

export const ACTOR_HEADERS = {
  'X-Actor-Id': '00000000-0000-4000-8000-000000000099',
  'Content-Type': 'application/json',
};
