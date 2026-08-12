import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import type { AppConfig } from './config';
import type { Logger } from './utils/logger';
import type { LibraryRepository } from './repositories/library.repository';
import { LibraryService } from './services/library.service';
import { FolderService } from './services/folder.service';
import { createLibraryController } from './controllers/libraryController';
import {
  createFolderController,
  createLibraryFoldersController,
  createLibraryTreeController,
} from './controllers/folderController';
import {
  errorHandler,
  requestContextMiddleware,
} from './middleware/request.middleware';

export interface AppServices {
  app: Express;
  config: AppConfig;
  repository: LibraryRepository;
  libraryService: LibraryService;
  folderService: FolderService;
}

export function createApp(
  config: AppConfig,
  repository: LibraryRepository,
  logger: Logger,
): AppServices {
  const libraryService = new LibraryService(repository, logger);
  const folderService = new FolderService(repository, logger);

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: config.NODE_ENV === 'production' ? undefined : false,
      crossOriginEmbedderPolicy: false,
    }),
  );

  app.use(
    cors({
      origin: config.corsOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: [
        'Authorization',
        'Content-Type',
        'X-Request-Id',
        'X-Actor-Id',
        'X-Actor-Roles',
      ],
    }),
  );

  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: false, limit: '64kb' }));
  app.use(requestContextMiddleware(logger, config));

  const limiter = rateLimit({
    windowMs: config.RATE_LIMIT_WINDOW_MS,
    max: config.RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'rate_limited',
      error_description: 'Too many requests; try again later',
    },
  });
  app.use(limiter);

  app.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'lcdrmp-library',
      store: config.LIBRARY_STORE,
      timestamp: new Date().toISOString(),
    });
  });

  const mountLibraryRoutes = (prefix: string): void => {
    app.use(`${prefix}/libraries`, createLibraryController(libraryService, logger));
    app.use(
      `${prefix}/libraries/:libraryId/folders`,
      createLibraryFoldersController(folderService, logger),
    );
    app.use(
      `${prefix}/libraries/:id/tree`,
      createLibraryTreeController(folderService, logger),
    );
    app.use(`${prefix}/folders`, createFolderController(folderService, logger));
  };

  // Task-specified REST surface
  mountLibraryRoutes('');
  // Architecture-aligned aliases under /api/v1
  mountLibraryRoutes('/api/v1');

  app.use(errorHandler(logger));

  return {
    app,
    config,
    repository,
    libraryService,
    folderService,
  };
}
