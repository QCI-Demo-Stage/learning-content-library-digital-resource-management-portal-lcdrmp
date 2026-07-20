import crypto from 'node:crypto';

/** Create a cryptographically strong random URL-safe string. */
export function randomUrlSafe(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

/** PKCE S256 code challenge from a code verifier. */
export function pkceChallengeS256(verifier: string): string {
  return crypto.createHash('sha256').update(verifier).digest('base64url');
}

/** Constant-time string comparison to mitigate timing attacks. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/** Redact bearer/token values from log payloads. */
export function redactSecrets(value: unknown): unknown {
  if (typeof value === 'string') {
    if (value.length > 20 && /^[A-Za-z0-9\-_.]+$/.test(value)) {
      return `${value.slice(0, 6)}…[redacted]`;
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(redactSecrets);
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (/token|secret|password|authorization|cookie/i.test(k)) {
        out[k] = '[redacted]';
      } else {
        out[k] = redactSecrets(v);
      }
    }
    return out;
  }
  return value;
}
