import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import type { AppConfig } from './config';
import type { Logger } from './utils/logger';
import type { RbacRepository } from './repositories/rbac.repository';
import { AuditService } from './services/audit.service';
import { RoleService } from './services/role.service';
import { PermissionService } from './services/permission.service';
import { createRolesRouter } from './routes/roles.routes';
import {
  createAssignRouter,
  createPermissionsRouter,
  createRolePermissionRouter,
} from './routes/permissions.routes';
import {
  errorHandler,
  requestContextMiddleware,
  asyncHandler,
} from './middleware/request.middleware';

export interface AppServices {
  app: Express;
  config: AppConfig;
  repository: RbacRepository;
  auditService: AuditService;
  roleService: RoleService;
  permissionService: PermissionService;
}

export function createApp(
  config: AppConfig,
  repository: RbacRepository,
  logger: Logger,
): AppServices {
  const auditService = new AuditService(repository, logger);
  const roleService = new RoleService(repository, auditService);
  const permissionService = new PermissionService(repository, auditService);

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
      allowedHeaders: ['Authorization', 'Content-Type', 'X-Request-Id', 'X-Actor-Id'],
    }),
  );

  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: false, limit: '64kb' }));
  app.use(requestContextMiddleware(logger, Boolean(config.REQUIRE_ACTOR_HEADER)));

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
      service: 'lcdrmp-iam',
      store: config.RBAC_STORE,
      timestamp: new Date().toISOString(),
    });
  });

  // Task-specified REST surface
  app.use('/roles', createRolesRouter(roleService));
  app.use('/roles/:roleId/permissions', createRolePermissionRouter(permissionService));
  app.use('/permissions', createPermissionsRouter(permissionService));
  app.use('/assign', createAssignRouter(permissionService));

  // Architecture-aligned aliases under /api/v1
  app.use('/api/v1/roles', createRolesRouter(roleService));
  app.use('/api/v1/roles/:roleId/permissions', createRolePermissionRouter(permissionService));
  app.use('/api/v1/permissions', createPermissionsRouter(permissionService));
  app.use('/api/v1/assign', createAssignRouter(permissionService));

  app.get(
    '/audit/events',
    asyncHandler(async (req, res) => {
      const limit = Math.min(Number(req.query.limit) || 50, 500);
      const events = await auditService.list(limit);
      res.status(200).json({ events });
    }),
  );

  app.use(errorHandler(logger));

  return {
    app,
    config,
    repository,
    auditService,
    roleService,
    permissionService,
  };
}
