/**
 * Security-model permission helpers aligned with permission-matrix.md v1.0.0.
 * Deny-by-default: unknown roles receive no LIB permissions.
 */

export const SYSTEM_ROLE_NAMES = ['Viewer', 'Editor', 'Admin', 'Service'] as const;

export type SystemRoleName = (typeof SYSTEM_ROLE_NAMES)[number];

export const LIB_PERMISSIONS = {
  LIBRARIES_READ: 'lib:libraries:read',
  LIBRARIES_WRITE: 'lib:libraries:write',
  FOLDERS_WRITE: 'lib:folders:write',
  ACL_WRITE: 'lib:acl:write',
} as const;

export type LibPermission = (typeof LIB_PERMISSIONS)[keyof typeof LIB_PERMISSIONS];

export const SYSTEM_ROLE_PERMISSIONS: Record<string, readonly string[]> = {
  Viewer: [LIB_PERMISSIONS.LIBRARIES_READ],
  Editor: [LIB_PERMISSIONS.LIBRARIES_READ, LIB_PERMISSIONS.FOLDERS_WRITE],
  Admin: [
    LIB_PERMISSIONS.LIBRARIES_READ,
    LIB_PERMISSIONS.LIBRARIES_WRITE,
    LIB_PERMISSIONS.FOLDERS_WRITE,
    LIB_PERMISSIONS.ACL_WRITE,
  ],
  Service: [],
};

/**
 * Resolve effective permission keys for a set of role names.
 */
export function permissionsForRoles(roles: string[]): Set<string> {
  const granted = new Set<string>();
  for (const role of roles) {
    const perms = SYSTEM_ROLE_PERMISSIONS[role];
    if (!perms) {
      continue;
    }
    for (const p of perms) {
      granted.add(p);
    }
  }
  return granted;
}

export function roleHasPermission(roles: string[], permission: string): boolean {
  return permissionsForRoles(roles).has(permission);
}
