import path from 'node:path';
import fs from 'node:fs';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  AUTH_PUBLIC_URL: z.string().url().default('http://localhost:3001'),
  AUTH_REDIRECT_PATH: z.string().default('/token'),

  KEYCLOAK_BASE_URL: z.string().url().default('http://localhost:8080'),
  KEYCLOAK_REALM: z.string().min(1).default('lcdrmp'),
  KEYCLOAK_CLIENT_ID: z.string().min(1).default('lcdrmp-auth-service'),
  KEYCLOAK_CLIENT_SECRET: z.string().min(1),
  OIDC_SCOPES: z.string().default('openid profile email'),
  OIDC_AUDIENCE: z.string().default('lcdrmp-api'),

  JWT_ISSUER: z.string().min(1).default('https://auth.lcdrmp.local'),
  JWT_AUDIENCE: z.string().min(1).default('lcdrmp-api'),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  JWT_PRIVATE_KEY_PATH: z.string().default('./keys/private.pem'),
  JWT_PUBLIC_KEY_PATH: z.string().default('./keys/public.pem'),
  JWT_PRIVATE_KEY: z.string().optional(),
  JWT_PUBLIC_KEY: z.string().optional(),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  CORS_ORIGINS: z.string().default('http://localhost:3000,http://localhost:3001'),
});

export type AppConfig = z.infer<typeof envSchema> & {
  keycloakIssuer: string;
  keycloakAuthorizationUrl: string;
  keycloakTokenUrl: string;
  keycloakJwksUrl: string;
  keycloakLogoutUrl: string;
  redirectUri: string;
  corsOrigins: string[];
  privateKeyPem: string;
  publicKeyPem: string;
};

function resolveKey(envValue: string | undefined, filePath: string): string {
  if (envValue && envValue.trim().length > 0) {
    return envValue.replace(/\\n/g, '\n');
  }
  const absolute = path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(absolute)) {
    throw new Error(`JWT key file not found: ${absolute}`);
  }
  return fs.readFileSync(absolute, 'utf8');
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid configuration: ${details}`);
  }

  const base = parsed.data;
  const issuer = `${base.KEYCLOAK_BASE_URL}/realms/${base.KEYCLOAK_REALM}`;

  return {
    ...base,
    keycloakIssuer: issuer,
    keycloakAuthorizationUrl: `${issuer}/protocol/openid-connect/auth`,
    keycloakTokenUrl: `${issuer}/protocol/openid-connect/token`,
    keycloakJwksUrl: `${issuer}/protocol/openid-connect/certs`,
    keycloakLogoutUrl: `${issuer}/protocol/openid-connect/logout`,
    redirectUri: `${base.AUTH_PUBLIC_URL}${base.AUTH_REDIRECT_PATH}`,
    corsOrigins: base.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean),
    privateKeyPem: resolveKey(base.JWT_PRIVATE_KEY, base.JWT_PRIVATE_KEY_PATH),
    publicKeyPem: resolveKey(base.JWT_PUBLIC_KEY, base.JWT_PUBLIC_KEY_PATH),
  };
}
