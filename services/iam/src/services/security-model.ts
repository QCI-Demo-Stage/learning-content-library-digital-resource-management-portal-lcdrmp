/**
 * Security-model validation helpers aligned with permission-matrix.md v1.0.0.
 * Deny-by-default: unknown permission keys are rejected at write time.
 */

export const SYSTEM_ROLE_NAMES = ['Viewer', 'Editor', 'Admin', 'Service'] as const;

export const PERMISSION_KEY_PATTERN =
  /^[a-z]{2,16}:[a-z][a-z0-9_-]{0,62}:[a-z][a-z0-9_-]{0,62}$/;

export const ROLE_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9_-]{1,63}$/;

export const KNOWN_PERMISSION_KEYS = [
  'iam:users:read',
  'iam:users:write',
  'iam:roles:read',
  'iam:roles:write',
  'iam:permissions:check',
  'iam:tokens:introspect',
  'lib:libraries:read',
  'lib:libraries:write',
  'lib:folders:write',
  'lib:acl:write',
  'doc:content:read',
  'doc:content:write',
  'doc:versions:read',
  'doc:versions:restore',
  'doc:content:delete',
  'doc:content:purge',
  'meta:tags:read',
  'meta:tags:write',
  'meta:taxonomy:write',
  'srch:query:execute',
  'wf:submissions:create',
  'wf:submissions:read',
  'wf:reviews:decide',
  'wf:publish:execute',
  'fav:items:read',
  'fav:items:write',
  'ntf:inbox:read',
  'ntf:prefs:write',
  'ntf:admin:write',
  'aud:logs:read',
  'aud:reports:read',
  'aud:reports:export',
  'sys:config:read',
  'sys:config:write',
  'sys:integrations:write',
] as const;

export const KNOWN_PERMISSION_SET = new Set<string>(KNOWN_PERMISSION_KEYS);

/** Permissions that require step-up MFA / reason code (security model §7). */
export const PRIVILEGED_PERMISSIONS = new Set([
  'iam:roles:write',
  'sys:integrations:write',
]);

export const SYSTEM_ROLE_PERMISSIONS: Record<string, readonly string[]> = {
  Viewer: [
    'iam:permissions:check',
    'lib:libraries:read',
    'doc:content:read',
    'doc:versions:read',
    'meta:tags:read',
    'srch:query:execute',
    'wf:submissions:read',
    'fav:items:read',
    'fav:items:write',
    'ntf:inbox:read',
    'ntf:prefs:write',
  ],
  Editor: [
    'iam:permissions:check',
    'lib:libraries:read',
    'lib:folders:write',
    'doc:content:read',
    'doc:content:write',
    'doc:versions:read',
    'doc:versions:restore',
    'doc:content:delete',
    'meta:tags:read',
    'meta:tags:write',
    'srch:query:execute',
    'wf:submissions:create',
    'wf:submissions:read',
    'fav:items:read',
    'fav:items:write',
    'ntf:inbox:read',
    'ntf:prefs:write',
  ],
  Admin: KNOWN_PERMISSION_KEYS.filter((k) => k !== 'iam:tokens:introspect'),
  Service: ['iam:permissions:check', 'iam:tokens:introspect'],
};

export function parsePermissionKey(key: string): {
  domain: string;
  resource: string;
  action: string;
} | null {
  if (!PERMISSION_KEY_PATTERN.test(key)) {
    return null;
  }
  const [domain, resource, action] = key.split(':');
  return { domain, resource, action };
}

export function toOauthScope(key: string): string {
  return `lcdrmp.${key.replace(/:/g, '.')}`;
}

export function isValidRoleName(name: string): boolean {
  return ROLE_NAME_PATTERN.test(name);
}

export function isSystemRoleName(name: string): boolean {
  return (SYSTEM_ROLE_NAMES as readonly string[]).includes(name);
}
