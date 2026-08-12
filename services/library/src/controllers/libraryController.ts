import { Router } from 'express';
import {
  asyncHandler,
  validateBody,
} from '../middleware/request.middleware';
import { rbacMiddleware } from '../middleware/rbac.middleware';
import {
  LibraryService,
  createLibrarySchema,
  parsePagination,
  updateLibrarySchema,
} from '../services/library.service';
import { LIB_PERMISSIONS } from '../services/security-model';
import type { ActorContext } from '../types/library.types';
import type { Logger } from '../utils/logger';
import { isUuid } from '../utils/ids';
import { AppError } from '../utils/errors';

function actorFrom(req: {
  actorId?: string | null;
  actorRoles?: string[];
  requestId?: string;
}): ActorContext {
  return {
    actorId: req.actorId ?? null,
    roles: req.actorRoles ?? [],
    requestId: req.requestId ?? null,
    aiIdentity: 'lcdrmp-library-service',
  };
}

/**
 * Library CRUD router.
 * Mount at `/libraries` (and `/api/v1/libraries`).
 * Every handler is preceded by `rbacMiddleware`.
 */
export function createLibraryController(
  libraryService: LibraryService,
  logger: Logger,
): Router {
  const router = Router();

  // POST /libraries — create library
  router.post(
    '/',
    rbacMiddleware(LIB_PERMISSIONS.LIBRARIES_WRITE, logger),
    validateBody(createLibrarySchema),
    asyncHandler(async (req, res) => {
      const library = await libraryService.create(req.body, actorFrom(req));
      res.status(201).json({ library });
    }),
  );

  // GET /libraries — paginated list
  router.get(
    '/',
    rbacMiddleware(LIB_PERMISSIONS.LIBRARIES_READ, logger),
    asyncHandler(async (req, res) => {
      const pagination = parsePagination(req.query as Record<string, unknown>);
      const tenantId =
        typeof req.query.tenantId === 'string' ? req.query.tenantId : undefined;
      const status =
        typeof req.query.status === 'string' ? req.query.status : undefined;
      const result = await libraryService.list(pagination, { tenantId, status });
      res.status(200).json({
        libraries: result.items,
        pagination: result.pagination,
      });
    }),
  );

  // GET /libraries/:id — detail
  router.get(
    '/:id',
    rbacMiddleware(LIB_PERMISSIONS.LIBRARIES_READ, logger),
    asyncHandler(async (req, res) => {
      if (!isUuid(req.params.id)) {
        throw new AppError(400, 'invalid_id', 'Library id must be a UUID');
      }
      const library = await libraryService.get(req.params.id);
      res.status(200).json({ library });
    }),
  );

  // PUT /libraries/:id — update
  router.put(
    '/:id',
    rbacMiddleware(LIB_PERMISSIONS.LIBRARIES_WRITE, logger),
    validateBody(updateLibrarySchema),
    asyncHandler(async (req, res) => {
      if (!isUuid(req.params.id)) {
        throw new AppError(400, 'invalid_id', 'Library id must be a UUID');
      }
      const library = await libraryService.update(
        req.params.id,
        req.body,
        actorFrom(req),
      );
      res.status(200).json({ library });
    }),
  );

  // DELETE /libraries/:id
  router.delete(
    '/:id',
    rbacMiddleware(LIB_PERMISSIONS.LIBRARIES_WRITE, logger),
    asyncHandler(async (req, res) => {
      if (!isUuid(req.params.id)) {
        throw new AppError(400, 'invalid_id', 'Library id must be a UUID');
      }
      await libraryService.remove(req.params.id, actorFrom(req));
      res.status(204).send();
    }),
  );

  return router;
}

export default createLibraryController;
