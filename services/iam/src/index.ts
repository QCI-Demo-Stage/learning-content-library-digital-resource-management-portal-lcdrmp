import { loadConfig } from './config';
import { createApp } from './app';
import { createLogger } from './utils/logger';
import { createRbacStore } from './db/store';

async function main(): Promise<void> {
  const config = loadConfig();
  const logger = createLogger(config.LOG_LEVEL);
  const store = await createRbacStore(config, logger);
  const { app } = createApp(config, store.repository, logger);

  const server = app.listen(config.PORT, () => {
    logger.info('IAM/RBAC service listening', {
      port: config.PORT,
      env: config.NODE_ENV,
      store: config.RBAC_STORE,
      action: 'server.start',
      result: 'success',
    });
  });

  const shutdown = (signal: string) => {
    logger.info('Shutting down', { signal, action: 'server.stop' });
    server.close(() => {
      void store.close().finally(() => process.exit(0));
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'error',
      message: 'Fatal startup error',
      meta: { error: message },
    }),
  );
  process.exit(1);
});
