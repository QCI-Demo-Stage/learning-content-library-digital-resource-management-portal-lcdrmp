import type { AppConfig } from '../src/config';
import { createApp } from '../src/app';
import { createLogger } from '../src/utils/logger';
import { MemoryLibraryRepository } from '../src/repositories/memory.repository';

export async function buildTestApp(options?: { defaultDevRoles?: string[] }) {
  const config: AppConfig = {
    NODE_ENV: 'test',
    PORT: 3003,
    LOG_LEVEL: 'error',
    LIBRARY_STORE: 'memory',
    DATABASE_URL: undefined,
    RATE_LIMIT_WINDOW_MS: 60_000,
    RATE_LIMIT_MAX: 10_000,
    CORS_ORIGINS: 'http://localhost:3000',
    REQUIRE_ACTOR_HEADER: false,
    DEFAULT_DEV_ROLES: options?.defaultDevRoles?.join(',') ?? '',
    corsOrigins: ['http://localhost:3000'],
    defaultDevRoles: options?.defaultDevRoles ?? [],
  };

  const repository = new MemoryLibraryRepository();
  const logger = createLogger('error');
  const services = createApp(config, repository, logger);
  return services;
}

export const ADMIN_HEADERS = {
  'X-Actor-Id': '00000000-0000-4000-8000-000000000099',
  'X-Actor-Roles': 'Admin',
  'Content-Type': 'application/json',
};

export const EDITOR_HEADERS = {
  'X-Actor-Id': '00000000-0000-4000-8000-000000000088',
  'X-Actor-Roles': 'Editor',
  'Content-Type': 'application/json',
};

export const VIEWER_HEADERS = {
  'X-Actor-Id': '00000000-0000-4000-8000-000000000077',
  'X-Actor-Roles': 'Viewer',
  'Content-Type': 'application/json',
};
