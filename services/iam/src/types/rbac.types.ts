export interface Role {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  isSystem: boolean;
  interactive: boolean;
  tenantId: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface Permission {
  id: string;
  key: string;
  oauthScope: string;
  domain: string;
  resource: string;
  action: string;
  description: string | null;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RolePermission {
  id: string;
  roleId: string;
  permissionId: string;
  grantedAt: string;
  grantedBy: string | null;
}

export interface UserRole {
  id: string;
  userId: string;
  roleId: string;
  tenantId: string | null;
  assignedAt: string;
  assignedBy: string | null;
  expiresAt: string | null;
  reasonCode: string | null;
}

export type AuditResult = 'success' | 'denied' | 'error';
export type ApprovalStatus = 'not_required' | 'approved' | 'denied' | 'pending';

export interface AuditEvent {
  id: string;
  occurredAt: string;
  actorId: string | null;
  aiIdentity: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  tenantId: string | null;
  requestId: string | null;
  approvalStatus: ApprovalStatus;
  result: AuditResult;
  details: Record<string, unknown>;
}

export interface PermissionCheckRequest {
  subject: {
    sub: string;
    tenantId?: string | null;
  };
  checks: Array<{
    permission: string;
    resourceId?: string | null;
  }>;
}

export interface PermissionCheckResult {
  permission: string;
  resourceId?: string | null;
  allowed: boolean;
}

export interface ActorContext {
  actorId: string | null;
  requestId: string | null;
  aiIdentity?: string | null;
}

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      actorId?: string | null;
    }
  }
}

export {};
