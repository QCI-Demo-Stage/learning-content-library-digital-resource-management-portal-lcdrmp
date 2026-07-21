import { Router } from 'express';
import {
  asyncHandler,
  validateBody,
} from '../middleware/request.middleware';
import {
  PermissionService,
  assignRolePermissionSchema,
  assignUserRoleSchema,
  createPermissionSchema,
  permissionCheckSchema,
} from '../services/permission.service';
import type { ActorContext } from '../types/rbac.types';

function actorFrom(req: { actorId?: string | null; requestId?: string }): ActorContext {
  return {
    actorId: req.actorId ?? null,
    requestId: req.requestId ?? null,
    aiIdentity: 'lcdrmp-iam-service',
  };
}

export function createPermissionsRouter(permissionService: PermissionService): Router {
  const router = Router();

  // POST /permissions — create permission record
  router.post(
    '/',
    validateBody(createPermissionSchema),
    asyncHandler(async (req, res) => {
      const permission = await permissionService.create(req.body, actorFrom(req));
      res.status(201).json({ permission });
    }),
  );

  // GET /permissions — list catalog
  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      const permissions = await permissionService.list();
      res.status(200).json({ permissions });
    }),
  );

  // POST /permissions/check — downstream authorization check
  router.post(
    '/check',
    validateBody(permissionCheckSchema),
    asyncHandler(async (req, res) => {
      const result = await permissionService.check(req.body, actorFrom(req));
      res.status(200).json(result);
    }),
  );

  return router;
}

export function createAssignRouter(permissionService: PermissionService): Router {
  const router = Router();

  // POST /assign — assign role to user (userId + roleId)
  router.post(
    '/',
    validateBody(assignUserRoleSchema),
    asyncHandler(async (req, res) => {
      const assignment = await permissionService.assignRoleToUser(req.body, actorFrom(req));
      res.status(201).json({ assignment });
    }),
  );

  return router;
}

export function createRolePermissionRouter(permissionService: PermissionService): Router {
  const router = Router({ mergeParams: true });

  // POST /roles/:roleId/permissions — assign permission to role
  router.post(
    '/',
    validateBody(assignRolePermissionSchema),
    asyncHandler(async (req, res) => {
      const roleId = req.params.roleId;
      const grant = await permissionService.assignPermissionToRole(
        roleId,
        req.body,
        actorFrom(req),
      );
      res.status(201).json({ grant });
    }),
  );

  return router;
}
