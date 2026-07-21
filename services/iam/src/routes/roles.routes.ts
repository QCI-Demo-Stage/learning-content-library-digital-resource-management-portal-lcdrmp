import { Router } from 'express';
import {
  asyncHandler,
  validateBody,
} from '../middleware/request.middleware';
import {
  RoleService,
  createRoleSchema,
  updateRoleSchema,
} from '../services/role.service';
import type { ActorContext } from '../types/rbac.types';

function actorFrom(req: { actorId?: string | null; requestId?: string }): ActorContext {
  return {
    actorId: req.actorId ?? null,
    requestId: req.requestId ?? null,
    aiIdentity: 'lcdrmp-iam-service',
  };
}

export function createRolesRouter(roleService: RoleService): Router {
  const router = Router();

  // POST /roles — create role
  router.post(
    '/',
    validateBody(createRoleSchema),
    asyncHandler(async (req, res) => {
      const role = await roleService.create(req.body, actorFrom(req));
      res.status(201).json({ role });
    }),
  );

  // GET /roles — list roles
  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const tenantId =
        typeof req.query.tenantId === 'string' ? req.query.tenantId : undefined;
      const roles = await roleService.list(tenantId);
      res.status(200).json({ roles });
    }),
  );

  // GET /roles/:id
  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      const role = await roleService.get(req.params.id);
      res.status(200).json({ role });
    }),
  );

  // PUT /roles/:id — update role
  router.put(
    '/:id',
    validateBody(updateRoleSchema),
    asyncHandler(async (req, res) => {
      const role = await roleService.update(req.params.id, req.body, actorFrom(req));
      res.status(200).json({ role });
    }),
  );

  // DELETE /roles/:id
  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      await roleService.remove(req.params.id, actorFrom(req));
      res.status(204).send();
    }),
  );

  return router;
}
