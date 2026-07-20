import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';

export const KEYCLOAK_BASE = 'http://keycloak.test';
export const REALM = 'lcdrmp';
export const ISSUER = `${KEYCLOAK_BASE}/realms/${REALM}`;
export const TOKEN_URL = `${ISSUER}/protocol/openid-connect/token`;
export const JWKS_URL = `${ISSUER}/protocol/openid-connect/certs`;
export const AUTH_URL = `${ISSUER}/protocol/openid-connect/auth`;

const keysDir = path.resolve(__dirname, '../keys');
const privateKeyPath = path.join(keysDir, 'private.pem');
const publicKeyPath = path.join(keysDir, 'public.pem');

export function ensureTestKeys(): void {
  if (!fs.existsSync(keysDir)) {
    fs.mkdirSync(keysDir, { recursive: true });
  }
  if (!fs.existsSync(privateKeyPath) || !fs.existsSync(publicKeyPath)) {
    const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
    });
    fs.writeFileSync(
      privateKeyPath,
      privateKey.export({ type: 'pkcs8', format: 'pem' }) as string,
      { mode: 0o600 },
    );
    fs.writeFileSync(
      publicKeyPath,
      publicKey.export({ type: 'spki', format: 'pem' }) as string,
    );
  }
}

export function testEnv(): NodeJS.ProcessEnv {
  ensureTestKeys();
  return {
    NODE_ENV: 'test',
    PORT: '3001',
    LOG_LEVEL: 'error',
    AUTH_PUBLIC_URL: 'http://localhost:3001',
    AUTH_REDIRECT_PATH: '/token',
    KEYCLOAK_BASE_URL: KEYCLOAK_BASE,
    KEYCLOAK_REALM: REALM,
    KEYCLOAK_CLIENT_ID: 'lcdrmp-auth-service',
    KEYCLOAK_CLIENT_SECRET: 'test-client-secret',
    OIDC_SCOPES: 'openid profile email',
    OIDC_AUDIENCE: 'lcdrmp-api',
    JWT_ISSUER: 'https://auth.lcdrmp.local',
    JWT_AUDIENCE: 'lcdrmp-api',
    JWT_ACCESS_TTL_SECONDS: '900',
    JWT_PRIVATE_KEY_PATH: privateKeyPath,
    JWT_PUBLIC_KEY_PATH: publicKeyPath,
    RATE_LIMIT_WINDOW_MS: '900000',
    RATE_LIMIT_MAX: '1000',
    CORS_ORIGINS: 'http://localhost:3000',
  };
}

/** Build an unsigned-looking JWT payload for decode-only paths (claims mapper). */
export async function buildUnsignedishJwt(
  payload: Record<string, unknown>,
  opts?: { issuer?: string; audience?: string; expiresIn?: string },
): Promise<string> {
  const { privateKey } = await generateKeyPair('RS256');
  let jwt = new SignJWT(payload)
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setSubject(String(payload.sub ?? 'user-1'))
    .setIssuedAt();

  if (opts?.issuer) {
    jwt = jwt.setIssuer(opts.issuer);
  }
  if (opts?.audience) {
    jwt = jwt.setAudience(opts.audience);
  }
  if (opts?.expiresIn) {
    jwt = jwt.setExpirationTime(opts.expiresIn);
  } else {
    jwt = jwt.setExpirationTime('15m');
  }

  return jwt.sign(privateKey);
}

export async function buildKeycloakRefreshJwt(): Promise<{
  token: string;
  jwks: { keys: Array<Record<string, unknown>> };
}> {
  const { privateKey, publicKey } = await generateKeyPair('RS256');
  const jwk = await exportJWK(publicKey);
  const publicJwk: Record<string, unknown> = {
    ...jwk,
    kid: 'test-kid',
    alg: 'RS256',
    use: 'sig',
  };

  const token = await new SignJWT({ typ: 'Refresh' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT', kid: 'test-kid' })
    .setIssuer(ISSUER)
    .setSubject('user-1')
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(privateKey);

  return { token, jwks: { keys: [publicJwk] } };
}
