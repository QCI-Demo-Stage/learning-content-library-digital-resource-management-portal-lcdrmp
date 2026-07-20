import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import type { AppConfig } from './config';
import { createAuthRouter } from './routes/auth.routes';
import { KeycloakService } from './services/keycloak.service';
import { JwtService } from './services/jwt.service';
import { AuthSessionStore } from './services/session.store';
import {
  createAuthMiddleware,
  errorHandler,
  requestContextMiddleware,
} from './middleware/auth.middleware';
import { createLogger } from './utils/logger';

export interface AppServices {
  app: Express;
  config: AppConfig;
  jwtService: JwtService;
  keycloak: KeycloakService;
  sessionStore: AuthSessionStore;
}

export function createApp(config: AppConfig): AppServices {
  const logger = createLogger(config.LOG_LEVEL);
  const jwtService = new JwtService(config);
  const keycloak = new KeycloakService(config, logger);
  const sessionStore = new AuthSessionStore();

  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet({
    contentSecurityPolicy: config.NODE_ENV === 'production' ? undefined : false,
    crossOriginEmbedderPolicy: false,
  }));

  app.use(cors({
    origin: config.corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type', 'X-Request-Id'],
  }));

  app.use(express.json({ limit: '32kb' }));
  app.use(express.urlencoded({ extended: false, limit: '32kb' }));
  app.use(requestContextMiddleware(logger));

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
      service: 'lcdrmp-auth',
      timestamp: new Date().toISOString(),
    });
  });

  app.use(createAuthRouter({ keycloak, jwtService, sessionStore, logger }));

  const requireAuth = createAuthMiddleware(jwtService, logger);
  app.get('/me', requireAuth, (req, res) => {
    res.status(200).json({ user: req.user });
  });

  app.use(errorHandler(logger));

  return { app, config, jwtService, keycloak, sessionStore };
}
