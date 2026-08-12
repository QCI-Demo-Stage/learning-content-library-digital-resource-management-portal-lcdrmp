import type { Request, Response, NextFunction } from 'express';
import { roleHasPermission } from '../services/security-model';
import type { Logger } from '../utils/logger';

/**
 * RBAC enforcement middleware.
 * Deny-by-default: the caller must possess the required permission via their roles
 * (supplied by the API gateway / IAM as `X-Actor-Roles`).
 */
export function rbacMiddleware(requiredPermission: string, logger?: Logger) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const roles = req.actorRoles ?? [];
    const allowed = roleHasPermission(roles, requiredPermission);

    if (!allowed) {
      logger?.warn('RBAC denial', {
        requestId: req.requestId,
        actorId: req.actorId,
        roles,
        permission: requiredPermission,
        action: 'rbac.check',
        result: 'denied',
      });
      res.status(403).json({
        error: 'forbidden',
        error_description: `Missing required permission: ${requiredPermission}`,
        permission: requiredPermission,
      });
      return;
    }

    logger?.debug('RBAC allowed', {
      requestId: req.requestId,
      actorId: req.actorId,
      roles,
      permission: requiredPermission,
      action: 'rbac.check',
      result: 'allowed',
    });

    next();
  };
}
