import type {
  ActorContext,
  AuditEvent,
  Permission,
  Role,
  RolePermission,
  UserRole,
} from '../types/rbac.types';

export interface CreateRoleInput {
  name: string;
  displayName: string;
  description?: string | null;
  interactive?: boolean;
  tenantId?: string | null;
  isSystem?: boolean;
}

export interface UpdateRoleInput {
  displayName?: string;
  description?: string | null;
  interactive?: boolean;
}

export interface CreatePermissionInput {
  key: string;
  oauthScope?: string;
  description?: string | null;
  isSystem?: boolean;
}

export interface AssignUserRoleInput {
  userId: string;
  roleId: string;
  tenantId?: string | null;
  expiresAt?: string | null;
  reasonCode?: string | null;
}

export interface AssignRolePermissionInput {
  roleId: string;
  permissionId: string;
}

export interface RbacRepository {
  listRoles(tenantId?: string | null): Promise<Role[]>;
  getRoleById(id: string): Promise<Role | null>;
  getRoleByName(name: string, tenantId?: string | null): Promise<Role | null>;
  createRole(input: CreateRoleInput, actor: ActorContext): Promise<Role>;
  updateRole(id: string, input: UpdateRoleInput, actor: ActorContext): Promise<Role>;
  deleteRole(id: string): Promise<void>;

  listPermissions(): Promise<Permission[]>;
  getPermissionById(id: string): Promise<Permission | null>;
  getPermissionByKey(key: string): Promise<Permission | null>;
  createPermission(input: CreatePermissionInput): Promise<Permission>;

  listRolePermissions(roleId: string): Promise<RolePermission[]>;
  assignPermissionToRole(
    input: AssignRolePermissionInput,
    actor: ActorContext,
  ): Promise<RolePermission>;
  revokePermissionFromRole(roleId: string, permissionId: string): Promise<boolean>;

  listUserRoles(userId: string, tenantId?: string | null): Promise<UserRole[]>;
  assignRoleToUser(input: AssignUserRoleInput, actor: ActorContext): Promise<UserRole>;
  revokeRoleFromUser(userId: string, roleId: string, tenantId?: string | null): Promise<boolean>;
  countUsersForRole(roleId: string): Promise<number>;

  /**
   * Returns whether the subject holds the permission via any non-expired role grant.
   * Object-level ACL is out of scope for this engine (BOLA enforced by resource services).
   */
  hasPermission(
    userId: string,
    permissionKey: string,
    tenantId?: string | null,
  ): Promise<boolean>;

  appendAudit(event: Omit<AuditEvent, 'id' | 'occurredAt'> & { occurredAt?: string }): Promise<AuditEvent>;
  listAuditEvents(limit?: number): Promise<AuditEvent[]>;

  seedSystemCatalog(): Promise<void>;
}
