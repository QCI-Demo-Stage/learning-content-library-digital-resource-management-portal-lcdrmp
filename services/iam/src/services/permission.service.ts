import { z } from 'zod';
import { AppError } from '../utils/errors';
import {
  PERMISSION_KEY_PATTERN,
  PRIVILEGED_PERMISSIONS,
  parsePermissionKey,
} from './security-model';
import type { RbacRepository } from '../repositories/rbac.repository';
import type {
  ActorContext,
  Permission,
  PermissionCheckRequest,
  PermissionCheckResult,
  RolePermission,
  UserRole,
} from '../types/rbac.types';
import type { AuditService } from './audit.service';

export const createPermissionSchema = z.object({
  key: z.string().min(5).max(128),
  oauthScope: z.string().min(3).max(160).optional(),
  description: z.string().max(2000).nullable().optional(),
});

export const assignUserRoleSchema = z.object({
  userId: z.string().uuid(),
  roleId: z.string().uuid(),
  tenantId: z.string().uuid().nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  reasonCode: z.string().min(1).max(64).nullable().optional(),
});

export const assignRolePermissionSchema = z.object({
  permissionId: z.string().uuid(),
});

export const permissionCheckSchema = z.object({
  subject: z.object({
    sub: z.string().min(1),
    tenantId: z.string().uuid().nullable().optional(),
  }),
  checks: z
    .array(
      z.object({
        permission: z.string().min(3).max(128),
        resourceId: z.string().nullable().optional(),
      }),
    )
    .min(1)
    .max(50),
});

export class PermissionService {
  constructor(
    private readonly repo: RbacRepository,
    private readonly audit: AuditService,
  ) {}

  async list(): Promise<Permission[]> {
    return this.repo.listPermissions();
  }

  async create(
    raw: z.infer<typeof createPermissionSchema>,
    actor: ActorContext,
  ): Promise<Permission> {
    if (!PERMISSION_KEY_PATTERN.test(raw.key)) {
      throw new AppError(
        400,
        'invalid_permission_key',
        'Permission key must match domain:resource:action per security model',
      );
    }
    if (!parsePermissionKey(raw.key)) {
      throw new AppError(400, 'invalid_permission_key', 'Unable to parse permission key');
    }

    const permission = await this.repo.createPermission({
      key: raw.key,
      oauthScope: raw.oauthScope,
      description: raw.description ?? null,
      isSystem: false,
    });

    await this.audit.emit({
      action: 'permission.create',
      resourceType: 'permission',
      resourceId: permission.id,
      result: 'success',
      details: { key: permission.key, oauthScope: permission.oauthScope },
      actor,
    });

    return permission;
  }

  async assignPermissionToRole(
    roleId: string,
    raw: z.infer<typeof assignRolePermissionSchema>,
    actor: ActorContext,
  ): Promise<RolePermission> {
    const grant = await this.repo.assignPermissionToRole(
      { roleId, permissionId: raw.permissionId },
      actor,
    );

    await this.audit.emit({
      action: 'role.permission.assign',
      resourceType: 'role_permission',
      resourceId: grant.id,
      result: 'success',
      details: { roleId, permissionId: raw.permissionId },
      actor,
    });

    return grant;
  }

  async assignRoleToUser(
    raw: z.infer<typeof assignUserRoleSchema>,
    actor: ActorContext,
  ): Promise<UserRole> {
    // Privileged IAM write — require reason code (security model §7 / SL-05)
    if (!raw.reasonCode || raw.reasonCode.trim().length === 0) {
      throw new AppError(
        400,
        'reason_code_required',
        'reasonCode is required for role assignment (privileged iam:roles:write)',
      );
    }

    const assignment = await this.repo.assignRoleToUser(
      {
        userId: raw.userId,
        roleId: raw.roleId,
        tenantId: raw.tenantId ?? null,
        expiresAt: raw.expiresAt ?? null,
        reasonCode: raw.reasonCode,
      },
      actor,
    );

    await this.audit.emit({
      action: 'user.role.assign',
      resourceType: 'user_role',
      resourceId: assignment.id,
      tenantId: assignment.tenantId,
      result: 'success',
      approvalStatus: 'approved',
      details: {
        userId: raw.userId,
        roleId: raw.roleId,
        reasonCode: raw.reasonCode,
        privilegedPermission: [...PRIVILEGED_PERMISSIONS],
      },
      actor,
    });

    return assignment;
  }

  async check(
    raw: PermissionCheckRequest,
    actor: ActorContext,
  ): Promise<{ results: PermissionCheckResult[] }> {
    const results: PermissionCheckResult[] = [];
    for (const check of raw.checks) {
      const allowed = await this.repo.hasPermission(
        raw.subject.sub,
        check.permission,
        raw.subject.tenantId ?? null,
      );
      results.push({
        permission: check.permission,
        resourceId: check.resourceId ?? null,
        allowed,
      });
    }

    await this.audit.emit({
      action: 'permission.check',
      resourceType: 'permission_check',
      resourceId: raw.subject.sub,
      tenantId: raw.subject.tenantId ?? null,
      result: 'success',
      details: {
        checkCount: results.length,
        allowedCount: results.filter((r) => r.allowed).length,
      },
      actor,
    });

    return { results };
  }
}
