import { loadConfig } from './config';
import { createApp } from './app';
import { createLogger } from './utils/logger';

async function main(): Promise<void> {
  const config = loadConfig();
  const logger = createLogger(config.LOG_LEVEL);
  const { app } = createApp(config);

  const server = app.listen(config.PORT, () => {
    logger.info('Auth service listening', {
      port: config.PORT,
      env: config.NODE_ENV,
      action: 'server.start',
      result: 'success',
    });
  });

  const shutdown = (signal: string) => {
    logger.info('Shutting down', { signal, action: 'server.stop' });
    server.close(() => process.exit(0));
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'error',
    message: 'Fatal startup error',
    meta: { error: message },
  }));
  process.exit(1);
});
