import { Router } from 'express';
import {
  asyncHandler,
  validateBody,
} from '../middleware/request.middleware';
import { rbacMiddleware } from '../middleware/rbac.middleware';
import {
  FolderService,
  createFolderSchema,
  normalizeFolderInput,
  parseDepth,
  updateFolderSchema,
} from '../services/folder.service';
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
 * Folder CRUD router with hierarchical retrieval.
 * Mount at `/folders` (and `/api/v1/folders`).
 * Nested create/list under libraries is also supported via `createLibraryFoldersController`.
 * Every handler is preceded by `rbacMiddleware`.
 */
export function createFolderController(
  folderService: FolderService,
  logger: Logger,
): Router {
  const router = Router();

  // POST /folders — create folder (libraryId required in body)
  router.post(
    '/',
    rbacMiddleware(LIB_PERMISSIONS.FOLDERS_WRITE, logger),
    validateBody(createFolderSchema),
    asyncHandler(async (req, res) => {
      const body = normalizeFolderInput(req.body);
      if (!body.libraryId) {
        throw new AppError(400, 'validation_error', 'libraryId is required');
      }
      const folder = await folderService.create(
        {
          libraryId: body.libraryId,
          name: body.name,
          parentFolderId: body.parentFolderId ?? null,
          inheritAcl: body.inheritAcl,
        },
        actorFrom(req),
      );
      res.status(201).json({ folder });
    }),
  );

  // GET /folders/:id?depth=N — hierarchical detail
  router.get(
    '/:id',
    rbacMiddleware(LIB_PERMISSIONS.LIBRARIES_READ, logger),
    asyncHandler(async (req, res) => {
      if (!isUuid(req.params.id)) {
        throw new AppError(400, 'invalid_id', 'Folder id must be a UUID');
      }
      const depth = parseDepth(req.query.depth, 1);
      const folder = await folderService.getTree(req.params.id, depth);
      res.status(200).json({ folder, depth });
    }),
  );

  // PUT /folders/:id — update / move
  router.put(
    '/:id',
    rbacMiddleware(LIB_PERMISSIONS.FOLDERS_WRITE, logger),
    validateBody(updateFolderSchema),
    asyncHandler(async (req, res) => {
      if (!isUuid(req.params.id)) {
        throw new AppError(400, 'invalid_id', 'Folder id must be a UUID');
      }
      const body = normalizeFolderInput(req.body);
      const folder = await folderService.update(
        req.params.id,
        {
          name: body.name,
          parentFolderId: body.parentFolderId,
          inheritAcl: body.inheritAcl,
        },
        actorFrom(req),
      );
      res.status(200).json({ folder });
    }),
  );

  // DELETE /folders/:id — deletes folder and descendants
  router.delete(
    '/:id',
    rbacMiddleware(LIB_PERMISSIONS.FOLDERS_WRITE, logger),
    asyncHandler(async (req, res) => {
      if (!isUuid(req.params.id)) {
        throw new AppError(400, 'invalid_id', 'Folder id must be a UUID');
      }
      await folderService.remove(req.params.id, actorFrom(req));
      res.status(204).send();
    }),
  );

  return router;
}

/**
 * Nested folder routes under a library:
 * POST /libraries/:libraryId/folders
 * GET  /libraries/:libraryId/folders?depth=N  (tree)
 * GET  /libraries/:libraryId/tree?depth=N     (architecture alias)
 */
export function createLibraryFoldersController(
  folderService: FolderService,
  logger: Logger,
): Router {
  const router = Router({ mergeParams: true });

  router.post(
    '/',
    rbacMiddleware(LIB_PERMISSIONS.FOLDERS_WRITE, logger),
    validateBody(createFolderSchema),
    asyncHandler(async (req, res) => {
      const libraryId = req.params.libraryId;
      if (!isUuid(libraryId)) {
        throw new AppError(400, 'invalid_id', 'Library id must be a UUID');
      }
      const body = normalizeFolderInput(req.body);
      const folder = await folderService.create(
        {
          libraryId,
          name: body.name,
          parentFolderId: body.parentFolderId ?? null,
          inheritAcl: body.inheritAcl,
        },
        actorFrom(req),
      );
      res.status(201).json({ folder });
    }),
  );

  router.get(
    '/',
    rbacMiddleware(LIB_PERMISSIONS.LIBRARIES_READ, logger),
    asyncHandler(async (req, res) => {
      const libraryId = req.params.libraryId;
      if (!isUuid(libraryId)) {
        throw new AppError(400, 'invalid_id', 'Library id must be a UUID');
      }
      const depth = parseDepth(req.query.depth, 50);
      const folders = await folderService.getLibraryTree(libraryId, depth);
      res.status(200).json({ folders, depth });
    }),
  );

  return router;
}

export function createLibraryTreeController(
  folderService: FolderService,
  logger: Logger,
): Router {
  const router = Router({ mergeParams: true });

  router.get(
    '/',
    rbacMiddleware(LIB_PERMISSIONS.LIBRARIES_READ, logger),
    asyncHandler(async (req, res) => {
      const libraryId = req.params.id;
      if (!isUuid(libraryId)) {
        throw new AppError(400, 'invalid_id', 'Library id must be a UUID');
      }
      const depth = parseDepth(req.query.depth, 50);
      const folders = await folderService.getLibraryTree(libraryId, depth);
      res.status(200).json({ libraryId, folders, depth });
    }),
  );

  return router;
}

export default createFolderController;
