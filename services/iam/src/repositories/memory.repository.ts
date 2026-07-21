import { AppError } from '../utils/errors';
import { newUuid, nowIso } from '../utils/ids';
import {
  KNOWN_PERMISSION_KEYS,
  SYSTEM_ROLE_NAMES,
  SYSTEM_ROLE_PERMISSIONS,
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

function sameTenant(a: string | null | undefined, b: string | null | undefined): boolean {
  return (a ?? null) === (b ?? null);
}

export class MemoryRbacRepository implements RbacRepository {
  private roles = new Map<string, Role>();
  private permissions = new Map<string, Permission>();
  private rolePermissions = new Map<string, RolePermission>();
  private userRoles = new Map<string, UserRole>();
  private auditEvents: AuditEvent[] = [];

  async seedSystemCatalog(): Promise<void> {
    if (this.roles.size > 0 || this.permissions.size > 0) {
      return;
    }

    const now = nowIso();
    const roleIds: Record<string, string> = {
      Viewer: '11111111-1111-1111-1111-111111111001',
      Editor: '11111111-1111-1111-1111-111111111002',
      Admin: '11111111-1111-1111-1111-111111111003',
      Service: '11111111-1111-1111-1111-111111111004',
    };

    for (const name of SYSTEM_ROLE_NAMES) {
      const role: Role = {
        id: roleIds[name],
        name,
        displayName: name,
        description: `${name} system role`,
        isSystem: true,
        interactive: name !== 'Service',
        tenantId: null,
        createdAt: now,
        updatedAt: now,
        createdBy: 'system',
        updatedBy: 'system',
      };
      this.roles.set(role.id, role);
    }

    let idx = 1;
    const permissionByKey = new Map<string, Permission>();
    for (const key of KNOWN_PERMISSION_KEYS) {
      const parsed = parsePermissionKey(key);
      if (!parsed) {
        continue;
      }
      const id = `22222222-2222-2222-2222-${String(idx).padStart(12, '0')}`;
      const permission: Permission = {
        id,
        key,
        oauthScope: toOauthScope(key),
        domain: parsed.domain,
        resource: parsed.resource,
        action: parsed.action,
        description: key,
        isSystem: true,
        createdAt: now,
        updatedAt: now,
      };
      this.permissions.set(id, permission);
      permissionByKey.set(key, permission);
      idx += 1;
    }

    for (const [roleName, keys] of Object.entries(SYSTEM_ROLE_PERMISSIONS)) {
      const roleId = roleIds[roleName];
      for (const key of keys) {
        const permission = permissionByKey.get(key);
        if (!permission) {
          continue;
        }
        const rp: RolePermission = {
          id: newUuid(),
          roleId,
          permissionId: permission.id,
          grantedAt: now,
          grantedBy: 'system',
        };
        this.rolePermissions.set(rp.id, rp);
      }
    }
  }

  async listRoles(tenantId?: string | null): Promise<Role[]> {
    const all = [...this.roles.values()];
    if (tenantId === undefined) {
      return all.sort((a, b) => a.name.localeCompare(b.name));
    }
    return all
      .filter((r) => r.tenantId === null || sameTenant(r.tenantId, tenantId))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async getRoleById(id: string): Promise<Role | null> {
    return this.roles.get(id) ?? null;
  }

  async getRoleByName(name: string, tenantId?: string | null): Promise<Role | null> {
    const lower = name.toLowerCase();
    for (const role of this.roles.values()) {
      if (role.name.toLowerCase() !== lower) {
        continue;
      }
      if (tenantId === undefined || sameTenant(role.tenantId, tenantId ?? null)) {
        return role;
      }
    }
    return null;
  }

  async createRole(input: CreateRoleInput, actor: ActorContext): Promise<Role> {
    const existing = await this.getRoleByName(input.name, input.tenantId ?? null);
    if (existing) {
      throw new AppError(409, 'role_name_conflict', `Role name '${input.name}' already exists`);
    }

    const now = nowIso();
    const role: Role = {
      id: newUuid(),
      name: input.name,
      displayName: input.displayName,
      description: input.description ?? null,
      isSystem: input.isSystem ?? false,
      interactive: input.interactive ?? true,
      tenantId: input.tenantId ?? null,
      createdAt: now,
      updatedAt: now,
      createdBy: actor.actorId,
      updatedBy: actor.actorId,
    };
    this.roles.set(role.id, role);
    return role;
  }

  async updateRole(id: string, input: UpdateRoleInput, actor: ActorContext): Promise<Role> {
    const role = this.roles.get(id);
    if (!role) {
      throw new AppError(404, 'role_not_found', `Role '${id}' not found`);
    }
    const updated: Role = {
      ...role,
      displayName: input.displayName ?? role.displayName,
      description: input.description !== undefined ? input.description : role.description,
      interactive: input.interactive ?? role.interactive,
      updatedAt: nowIso(),
      updatedBy: actor.actorId,
    };
    this.roles.set(id, updated);
    return updated;
  }

  async deleteRole(id: string): Promise<void> {
    const role = this.roles.get(id);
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
    for (const [rpId, rp] of this.rolePermissions) {
      if (rp.roleId === id) {
        this.rolePermissions.delete(rpId);
      }
    }
    this.roles.delete(id);
  }

  async listPermissions(): Promise<Permission[]> {
    return [...this.permissions.values()].sort((a, b) => a.key.localeCompare(b.key));
  }

  async getPermissionById(id: string): Promise<Permission | null> {
    return this.permissions.get(id) ?? null;
  }

  async getPermissionByKey(key: string): Promise<Permission | null> {
    for (const p of this.permissions.values()) {
      if (p.key === key) {
        return p;
      }
    }
    return null;
  }

  async createPermission(input: CreatePermissionInput): Promise<Permission> {
    const existing = await this.getPermissionByKey(input.key);
    if (existing) {
      throw new AppError(409, 'permission_conflict', `Permission '${input.key}' already exists`);
    }
    const parsed = parsePermissionKey(input.key);
    if (!parsed) {
      throw new AppError(
        400,
        'invalid_permission_key',
        'Permission key must match domain:resource:action',
      );
    }
    const oauthScope = input.oauthScope ?? toOauthScope(input.key);
    for (const p of this.permissions.values()) {
      if (p.oauthScope === oauthScope) {
        throw new AppError(409, 'scope_conflict', `OAuth scope '${oauthScope}' already exists`);
      }
    }
    const now = nowIso();
    const permission: Permission = {
      id: newUuid(),
      key: input.key,
      oauthScope,
      domain: parsed.domain,
      resource: parsed.resource,
      action: parsed.action,
      description: input.description ?? null,
      isSystem: input.isSystem ?? false,
      createdAt: now,
      updatedAt: now,
    };
    this.permissions.set(permission.id, permission);
    return permission;
  }

  async listRolePermissions(roleId: string): Promise<RolePermission[]> {
    return [...this.rolePermissions.values()].filter((rp) => rp.roleId === roleId);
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
    for (const rp of this.rolePermissions.values()) {
      if (rp.roleId === input.roleId && rp.permissionId === input.permissionId) {
        throw new AppError(409, 'grant_exists', 'Permission already granted to role');
      }
    }
    const grant: RolePermission = {
      id: newUuid(),
      roleId: input.roleId,
      permissionId: input.permissionId,
      grantedAt: nowIso(),
      grantedBy: actor.actorId,
    };
    this.rolePermissions.set(grant.id, grant);
    return grant;
  }

  async revokePermissionFromRole(roleId: string, permissionId: string): Promise<boolean> {
    for (const [id, rp] of this.rolePermissions) {
      if (rp.roleId === roleId && rp.permissionId === permissionId) {
        this.rolePermissions.delete(id);
        return true;
      }
    }
    return false;
  }

  async listUserRoles(userId: string, tenantId?: string | null): Promise<UserRole[]> {
    return [...this.userRoles.values()].filter((ur) => {
      if (ur.userId !== userId) {
        return false;
      }
      if (tenantId === undefined) {
        return true;
      }
      return sameTenant(ur.tenantId, tenantId);
    });
  }

  async assignRoleToUser(input: AssignUserRoleInput, actor: ActorContext): Promise<UserRole> {
    const role = await this.getRoleById(input.roleId);
    if (!role) {
      throw new AppError(404, 'role_not_found', `Role '${input.roleId}' not found`);
    }
    const tenantId = input.tenantId ?? null;
    for (const ur of this.userRoles.values()) {
      if (
        ur.userId === input.userId &&
        ur.roleId === input.roleId &&
        sameTenant(ur.tenantId, tenantId)
      ) {
        throw new AppError(409, 'assignment_exists', 'User already has this role');
      }
    }
    const assignment: UserRole = {
      id: newUuid(),
      userId: input.userId,
      roleId: input.roleId,
      tenantId,
      assignedAt: nowIso(),
      assignedBy: actor.actorId,
      expiresAt: input.expiresAt ?? null,
      reasonCode: input.reasonCode ?? null,
    };
    this.userRoles.set(assignment.id, assignment);
    return assignment;
  }

  async revokeRoleFromUser(
    userId: string,
    roleId: string,
    tenantId?: string | null,
  ): Promise<boolean> {
    for (const [id, ur] of this.userRoles) {
      if (
        ur.userId === userId &&
        ur.roleId === roleId &&
        (tenantId === undefined || sameTenant(ur.tenantId, tenantId))
      ) {
        this.userRoles.delete(id);
        return true;
      }
    }
    return false;
  }

  async countUsersForRole(roleId: string): Promise<number> {
    let count = 0;
    for (const ur of this.userRoles.values()) {
      if (ur.roleId === roleId) {
        count += 1;
      }
    }
    return count;
  }

  async hasPermission(
    userId: string,
    permissionKey: string,
    tenantId?: string | null,
  ): Promise<boolean> {
    const now = Date.now();
    const permission = await this.getPermissionByKey(permissionKey);
    if (!permission) {
      return false;
    }

    for (const ur of this.userRoles.values()) {
      if (ur.userId !== userId) {
        continue;
      }
      if (ur.expiresAt && Date.parse(ur.expiresAt) <= now) {
        continue;
      }
      if (
        tenantId != null &&
        ur.tenantId != null &&
        !sameTenant(ur.tenantId, tenantId)
      ) {
        continue;
      }
      for (const rp of this.rolePermissions.values()) {
        if (rp.roleId === ur.roleId && rp.permissionId === permission.id) {
          return true;
        }
      }
    }
    return false;
  }

  async appendAudit(
    event: Omit<AuditEvent, 'id' | 'occurredAt'> & { occurredAt?: string },
  ): Promise<AuditEvent> {
    const full: AuditEvent = {
      id: newUuid(),
      occurredAt: event.occurredAt ?? nowIso(),
      actorId: event.actorId,
      aiIdentity: event.aiIdentity ?? 'lcdrmp-iam-service',
      action: event.action,
      resourceType: event.resourceType,
      resourceId: event.resourceId,
      tenantId: event.tenantId,
      requestId: event.requestId,
      approvalStatus: event.approvalStatus,
      result: event.result,
      details: event.details,
    };
    this.auditEvents.push(full);
    return full;
  }

  async listAuditEvents(limit = 100): Promise<AuditEvent[]> {
    return this.auditEvents.slice(-limit).reverse();
  }
}
