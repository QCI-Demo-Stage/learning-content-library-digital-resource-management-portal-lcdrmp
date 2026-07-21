import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';
import type { AppConfig } from '../config';
import type { Logger } from '../utils/logger';
import type { RbacRepository } from '../repositories/rbac.repository';
import { MemoryRbacRepository } from '../repositories/memory.repository';
import { PostgresRbacRepository } from '../repositories/postgres.repository';

export interface StoreBundle {
  repository: RbacRepository;
  pool: Pool | null;
  close: () => Promise<void>;
}

export async function createRbacStore(
  config: AppConfig,
  logger: Logger,
): Promise<StoreBundle> {
  if (config.RBAC_STORE === 'memory') {
    const repository = new MemoryRbacRepository();
    await repository.seedSystemCatalog();
    logger.info('RBAC store initialized', { store: 'memory', action: 'store.init', result: 'success' });
    return {
      repository,
      pool: null,
      close: async () => undefined,
    };
  }

  const pool = new Pool({
    connectionString: config.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    ssl: config.NODE_ENV === 'production' ? { rejectUnauthorized: true } : undefined,
  });

  if (config.RBAC_AUTO_MIGRATE) {
    const migrationPath = path.resolve(
      process.cwd(),
      '../../db/migrations/001_rbac_schema.sql',
    );
    const fallback = path.resolve(process.cwd(), 'db/migrations/001_rbac_schema.sql');
    const file = fs.existsSync(migrationPath) ? migrationPath : fallback;
    const sql = fs.readFileSync(file, 'utf8');
    await pool.query(sql);
    logger.info('RBAC schema migrated', { file, action: 'store.migrate', result: 'success' });
  }

  const repository = new PostgresRbacRepository(pool);
  logger.info('RBAC store initialized', { store: 'postgres', action: 'store.init', result: 'success' });

  return {
    repository,
    pool,
    close: async () => {
      await pool.end();
    },
  };
}
