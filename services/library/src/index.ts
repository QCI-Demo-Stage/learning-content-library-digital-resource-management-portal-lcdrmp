import { loadConfig } from './config';
import { createApp } from './app';
import { MemoryLibraryRepository } from './repositories/memory.repository';
import { createLogger } from './utils/logger';

async function main(): Promise<void> {
  const config = loadConfig();
  const logger = createLogger(config.LOG_LEVEL);

  if (config.LIBRARY_STORE === 'postgres') {
    throw new Error(
      'PostgreSQL store adapter is not wired in this build; use LIBRARY_STORE=memory or apply db/migrations/002_library_schema.sql and extend the repository',
    );
  }

  const repository = new MemoryLibraryRepository();
  const { app } = createApp(config, repository, logger);

  const server = app.listen(config.PORT, () => {
    logger.info('Library service listening', {
      action: 'service.start',
      result: 'success',
      port: config.PORT,
      store: config.LIBRARY_STORE,
      env: config.NODE_ENV,
    });
  });

  const shutdown = (signal: string) => {
    logger.info('Shutting down', { action: 'service.stop', signal });
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err) => {
  console.error(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'error',
      message: 'Fatal startup error',
      aiIdentity: 'lcdrmp-library-service',
      meta: { error: err instanceof Error ? err.message : String(err) },
    }),
  );
  process.exit(1);
});
