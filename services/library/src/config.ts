import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3003),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  LIBRARY_STORE: z.enum(['memory', 'postgres']).default('memory'),
  DATABASE_URL: z.string().optional(),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(200),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://localhost:3001,http://localhost:3003'),
  REQUIRE_ACTOR_HEADER: z
    .string()
    .optional()
    .transform((v) => v === 'true' || v === '1'),
  DEFAULT_DEV_ROLES: z.string().default('Admin'),
});

export type AppConfig = z.infer<typeof envSchema> & {
  corsOrigins: string[];
  defaultDevRoles: string[];
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid configuration: ${details}`);
  }

  const base = parsed.data;
  if (base.LIBRARY_STORE === 'postgres' && !base.DATABASE_URL) {
    throw new Error('DATABASE_URL is required when LIBRARY_STORE=postgres');
  }

  return {
    ...base,
    corsOrigins: base.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean),
    defaultDevRoles: base.DEFAULT_DEV_ROLES.split(',')
      .map((r) => r.trim())
      .filter(Boolean),
  };
}
