import { decodeJwt } from 'jose';
import type { ServiceJwtClaims } from '../types/auth.types';

interface IdTokenClaims {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  preferred_username?: string;
  lcdrmp_roles?: unknown;
  realm_access?: { roles?: string[] };
  nonce?: string;
  scope?: string;
}

/**
 * Map Keycloak ID/access token claims into LCDRMP service JWT claims.
 * Role resolution order per OIDC requirements (SL-03):
 * 1) lcdrmp_roles  2) realm roles / groups  3) empty (deny elevated)
 */
export function mapIdpClaimsToServiceClaims(
  idToken: string | undefined,
  accessToken: string,
  fallbackScope?: string,
): ServiceJwtClaims {
  const idClaims = idToken ? (decodeJwt(idToken) as IdTokenClaims) : {};
  const accessClaims = decodeJwt(accessToken) as IdTokenClaims;

  const sub = idClaims.sub ?? accessClaims.sub;
  if (!sub) {
    throw new Error('IdP token missing subject');
  }

  const lcdrmpRoles = resolveRoles(idClaims, accessClaims);
  const scope =
    (typeof accessClaims.scope === 'string' && accessClaims.scope) ||
    fallbackScope ||
    'openid profile email';

  return {
    sub,
    email: idClaims.email ?? accessClaims.email,
    email_verified: idClaims.email_verified ?? accessClaims.email_verified,
    name: idClaims.name ?? accessClaims.name,
    preferred_username: idClaims.preferred_username ?? accessClaims.preferred_username,
    lcdrmp_roles: lcdrmpRoles,
    scope,
  };
}

export function extractNonce(idToken: string | undefined): string | undefined {
  if (!idToken) {
    return undefined;
  }
  const claims = decodeJwt(idToken) as IdTokenClaims;
  return typeof claims.nonce === 'string' ? claims.nonce : undefined;
}

function resolveRoles(idClaims: IdTokenClaims, accessClaims: IdTokenClaims): string[] {
  const fromCustom =
    normalizeRoles(idClaims.lcdrmp_roles) ?? normalizeRoles(accessClaims.lcdrmp_roles);
  if (fromCustom && fromCustom.length > 0) {
    return fromCustom;
  }

  const fromRealm =
    normalizeRoles(idClaims.realm_access?.roles) ??
    normalizeRoles(accessClaims.realm_access?.roles);
  if (fromRealm && fromRealm.length > 0) {
    return fromRealm.filter((r) => ['viewer', 'editor', 'admin'].includes(r));
  }

  return [];
}

function normalizeRoles(value: unknown): string[] | undefined {
  if (!value) {
    return undefined;
  }
  if (Array.isArray(value)) {
    return value.filter((v): v is string => typeof v === 'string');
  }
  if (typeof value === 'string') {
    return value.split(/[,\s]+/).filter(Boolean);
  }
  return undefined;
}
