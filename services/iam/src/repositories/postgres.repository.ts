import type { Pool, QueryResultRow } from 'pg';
import { AppError } from '../utils/errors';
import {
  parsePermissionKey,
  toOauthScope,
} from '../services/security-model';
import type {
  ActorContext,
  AuditEvent,
  Permission,
  Role,
  RolePermission,
  UserRole,
} from '../types/rbac.types';
import type {
  AssignRolePermissionInput,
  AssignUserRoleInput,
  CreatePermissionInput,
  CreateRoleInput,
  RbacRepository,
  UpdateRoleInput,
} from './rbac.repository';

function mapRole(row: QueryResultRow): Role {
  return {
    id: row.id,
    name: row.name,
    displayName: row.display_name,
    description: row.description,
    isSystem: row.is_system,
    interactive: row.interactive,
    tenantId: row.tenant_id,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    createdBy: row.created_by,
    updatedBy: row.updated_by,
  };
}

function mapPermission(row: QueryResultRow): Permission {
  return {
    id: row.id,
    key: row.key,
    oauthScope: row.oauth_scope,
    domain: row.domain,
    resource: row.resource,
    action: row.action,
    description: row.description,
    isSystem: row.is_system,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function mapRolePermission(row: QueryResultRow): RolePermission {
  return {
    id: row.id,
    roleId: row.role_id,
    permissionId: row.permission_id,
    grantedAt: new Date(row.granted_at).toISOString(),
    grantedBy: row.granted_by,
  };
}

function mapUserRole(row: QueryResultRow): UserRole {
  return {
    id: row.id,
    userId: row.user_id,
    roleId: row.role_id,
    tenantId: row.tenant_id,
    assignedAt: new Date(row.assigned_at).toISOString(),
    assignedBy: row.assigned_by,
    expiresAt: row.expires_at ? new Date(row.expires_at).toISOString() : null,
    reasonCode: row.reason_code,
  };
}

function mapAudit(row: QueryResultRow): AuditEvent {
  return {
    id: row.id,
    occurredAt: new Date(row.occurred_at).toISOString(),
    actorId: row.actor_id,
    aiIdentity: row.ai_identity,
    action: row.action,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    tenantId: row.tenant_id,
    requestId: row.request_id,
    approvalStatus: row.approval_status,
    result: row.result,
    details: row.details ?? {},
  };
}

export class PostgresRbacRepository implements RbacRepository {
  constructor(private readonly pool: Pool) {}

  async seedSystemCatalog(): Promise<void> {
    // Seeded by SQL migration; no-op at runtime.
  }

  async listRoles(tenantId?: string | null): Promise<Role[]> {
    if (tenantId === undefined) {
      const result = await this.pool.query('SELECT * FROM iam.roles ORDER BY name');
      return result.rows.map(mapRole);
    }
    const result = await this.pool.query(
      `SELECT * FROM iam.roles
       WHERE tenant_id IS NULL OR tenant_id = $1
       ORDER BY name`,
      [tenantId],
    );
    return result.rows.map(mapRole);
  }

  async getRoleById(id: string): Promise<Role | null> {
    const result = await this.pool.query('SELECT * FROM iam.roles WHERE id = $1', [id]);
    return result.rows[0] ? mapRole(result.rows[0]) : null;
  }

  async getRoleByName(name: string, tenantId?: string | null): Promise<Role | null> {
    const result = await this.pool.query(
      `SELECT * FROM iam.roles
       WHERE LOWER(name) = LOWER($1)
         AND (($2::uuid IS NULL AND tenant_id IS NULL) OR tenant_id IS NOT DISTINCT FROM $2::uuid)
       LIMIT 1`,
      [name, tenantId ?? null],
    );
    return result.rows[0] ? mapRole(result.rows[0]) : null;
  }

  async createRole(input: CreateRoleInput, actor: ActorContext): Promise<Role> {
    const existing = await this.getRoleByName(input.name, input.tenantId ?? null);
    if (existing) {
      throw new AppError(409, 'role_name_conflict', `Role name '${input.name}' already exists`);
    }
    try {
      const result = await this.pool.query(
        `INSERT INTO iam.roles
          (name, display_name, description, is_system, interactive, tenant_id, created_by, updated_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $7)
         RETURNING *`,
        [
          input.name,
          input.displayName,
          input.description ?? null,
          input.isSystem ?? false,
          input.interactive ?? true,
          input.tenantId ?? null,
          actor.actorId,
        ],
      );
      return mapRole(result.rows[0]);
    } catch (err: unknown) {
      if (isUniqueViolation(err)) {
        throw new AppError(409, 'role_name_conflict', `Role name '${input.name}' already exists`);
      }
      throw err;
    }
  }

  async updateRole(id: string, input: UpdateRoleInput, actor: ActorContext): Promise<Role> {
    const existing = await this.getRoleById(id);
    if (!existing) {
      throw new AppError(404, 'role_not_found', `Role '${id}' not found`);
    }
    const result = await this.pool.query(
      `UPDATE iam.roles
       SET display_name = COALESCE($2, display_name),
           description = CASE WHEN $3::boolean THEN $4 ELSE description END,
           interactive = COALESCE($5, interactive),
           updated_by = $6
       WHERE id = $1
       RETURNING *`,
      [
        id,
        input.displayName ?? null,
        input.description !== undefined,
        input.description ?? null,
        input.interactive ?? null,
        actor.actorId,
      ],
    );
    return mapRole(result.rows[0]);
  }

  async deleteRole(id: string): Promise<void> {
    const role = await this.getRoleById(id);
    if (!role) {
      throw new AppError(404, 'role_not_found', `Role '${id}' not found`);
    }
    if (role.isSystem) {
      throw new AppError(403, 'system_role_immutable', 'System roles cannot be deleted');
    }
    const assigned = await this.countUsersForRole(id);
    if (assigned > 0) {
      throw new AppError(
        409,
        'role_in_use',
        `Role '${id}' cannot be deleted while assigned to ${assigned} user(s)`,
      );
    }
    await this.pool.query('DELETE FROM iam.roles WHERE id = $1', [id]);
  }

  async listPermissions(): Promise<Permission[]> {
    const result = await this.pool.query('SELECT * FROM iam.permissions ORDER BY key');
    return result.rows.map(mapPermission);
  }

  async getPermissionById(id: string): Promise<Permission | null> {
    const result = await this.pool.query('SELECT * FROM iam.permissions WHERE id = $1', [id]);
    return result.rows[0] ? mapPermission(result.rows[0]) : null;
  }

  async getPermissionByKey(key: string): Promise<Permission | null> {
    const result = await this.pool.query('SELECT * FROM iam.permissions WHERE key = $1', [key]);
    return result.rows[0] ? mapPermission(result.rows[0]) : null;
  }

  async createPermission(input: CreatePermissionInput): Promise<Permission> {
    const parsed = parsePermissionKey(input.key);
    if (!parsed) {
      throw new AppError(
        400,
        'invalid_permission_key',
        'Permission key must match domain:resource:action',
      );
    }
    const oauthScope = input.oauthScope ?? toOauthScope(input.key);
    try {
      const result = await this.pool.query(
        `INSERT INTO iam.permissions
          (key, oauth_scope, domain, resource, action, description, is_system)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          input.key,
          oauthScope,
          parsed.domain,
          parsed.resource,
          parsed.action,
          input.description ?? null,
          input.isSystem ?? false,
        ],
      );
      return mapPermission(result.rows[0]);
    } catch (err: unknown) {
      if (isUniqueViolation(err)) {
        throw new AppError(409, 'permission_conflict', `Permission '${input.key}' already exists`);
      }
      throw err;
    }
  }

  async listRolePermissions(roleId: string): Promise<RolePermission[]> {
    const result = await this.pool.query(
      'SELECT * FROM iam.role_permissions WHERE role_id = $1',
      [roleId],
    );
    return result.rows.map(mapRolePermission);
  }

  async assignPermissionToRole(
    input: AssignRolePermissionInput,
    actor: ActorContext,
  ): Promise<RolePermission> {
    const role = await this.getRoleById(input.roleId);
    if (!role) {
      throw new AppError(404, 'role_not_found', `Role '${input.roleId}' not found`);
    }
    const permission = await this.getPermissionById(input.permissionId);
    if (!permission) {
      throw new AppError(
        404,
        'permission_not_found',
        `Permission '${input.permissionId}' not found`,
      );
    }
    try {
      const result = await this.pool.query(
        `INSERT INTO iam.role_permissions (role_id, permission_id, granted_by)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [input.roleId, input.permissionId, actor.actorId],
      );
      return mapRolePermission(result.rows[0]);
    } catch (err: unknown) {
      if (isUniqueViolation(err)) {
        throw new AppError(409, 'grant_exists', 'Permission already granted to role');
      }
      throw err;
    }
  }

  async revokePermissionFromRole(roleId: string, permissionId: string): Promise<boolean> {
    const result = await this.pool.query(
      'DELETE FROM iam.role_permissions WHERE role_id = $1 AND permission_id = $2',
      [roleId, permissionId],
    );
    return (result.rowCount ?? 0) > 0;
  }

  async listUserRoles(userId: string, tenantId?: string | null): Promise<UserRole[]> {
    if (tenantId === undefined) {
      const result = await this.pool.query(
        'SELECT * FROM iam.user_roles WHERE user_id = $1',
        [userId],
      );
      return result.rows.map(mapUserRole);
    }
    const result = await this.pool.query(
      `SELECT * FROM iam.user_roles
       WHERE user_id = $1 AND tenant_id IS NOT DISTINCT FROM $2::uuid`,
      [userId, tenantId],
    );
    return result.rows.map(mapUserRole);
  }

  async assignRoleToUser(input: AssignUserRoleInput, actor: ActorContext): Promise<UserRole> {
    const role = await this.getRoleById(input.roleId);
    if (!role) {
      throw new AppError(404, 'role_not_found', `Role '${input.roleId}' not found`);
    }
    try {
      const result = await this.pool.query(
        `INSERT INTO iam.user_roles
          (user_id, role_id, tenant_id, assigned_by, expires_at, reason_code)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          input.userId,
          input.roleId,
          input.tenantId ?? null,
          actor.actorId,
          input.expiresAt ?? null,
          input.reasonCode ?? null,
        ],
      );
      return mapUserRole(result.rows[0]);
    } catch (err: unknown) {
      if (isUniqueViolation(err)) {
        throw new AppError(409, 'assignment_exists', 'User already has this role');
      }
      throw err;
    }
  }

  async revokeRoleFromUser(
    userId: string,
    roleId: string,
    tenantId?: string | null,
  ): Promise<boolean> {
    const result = await this.pool.query(
      `DELETE FROM iam.user_roles
       WHERE user_id = $1 AND role_id = $2
         AND ($3::uuid IS NULL OR tenant_id IS NOT DISTINCT FROM $3::uuid)`,
      [userId, roleId, tenantId ?? null],
    );
    return (result.rowCount ?? 0) > 0;
  }

  async countUsersForRole(roleId: string): Promise<number> {
    const result = await this.pool.query(
      'SELECT COUNT(*)::int AS count FROM iam.user_roles WHERE role_id = $1',
      [roleId],
    );
    return result.rows[0]?.count ?? 0;
  }

  async hasPermission(
    userId: string,
    permissionKey: string,
    tenantId?: string | null,
  ): Promise<boolean> {
    const result = await this.pool.query(
      `SELECT EXISTS (
         SELECT 1
         FROM iam.user_roles ur
         JOIN iam.role_permissions rp ON rp.role_id = ur.role_id
         JOIN iam.permissions p ON p.id = rp.permission_id
         WHERE ur.user_id = $1
           AND (ur.expires_at IS NULL OR ur.expires_at > NOW())
           AND ($2::uuid IS NULL OR ur.tenant_id IS NULL OR ur.tenant_id = $2::uuid)
           AND p.key = $3
       ) AS allowed`,
      [userId, tenantId ?? null, permissionKey],
    );
    return Boolean(result.rows[0]?.allowed);
  }

  async appendAudit(
    event: Omit<AuditEvent, 'id' | 'occurredAt'> & { occurredAt?: string },
  ): Promise<AuditEvent> {
    const result = await this.pool.query(
      `INSERT INTO iam.audit_events
        (actor_id, ai_identity, action, resource_type, resource_id, tenant_id,
         request_id, approval_status, result, details, occurred_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, COALESCE($11::timestamptz, NOW()))
       RETURNING *`,
      [
        event.actorId,
        event.aiIdentity ?? 'lcdrmp-iam-service',
        event.action,
        event.resourceType,
        event.resourceId,
        event.tenantId,
        event.requestId,
        event.approvalStatus,
        event.result,
        JSON.stringify(event.details ?? {}),
        event.occurredAt ?? null,
      ],
    );
    return mapAudit(result.rows[0]);
  }

  async listAuditEvents(limit = 100): Promise<AuditEvent[]> {
    const result = await this.pool.query(
      'SELECT * FROM iam.audit_events ORDER BY occurred_at DESC LIMIT $1',
      [limit],
    );
    return result.rows.map(mapAudit);
  }
}

function isUniqueViolation(err: unknown): boolean {
  return Boolean(
    err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as { code: string }).code === '23505',
  );
}
