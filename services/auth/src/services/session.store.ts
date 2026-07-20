import type { AuthSession } from '../types/auth.types';

const DEFAULT_TTL_MS = 10 * 60 * 1000;

/**
 * In-memory OIDC login session store (state/nonce/PKCE verifier).
 * Suitable for single-instance local/dev. Production should use Redis or similar.
 */
export class AuthSessionStore {
  private readonly sessions = new Map<string, AuthSession>();

  constructor(private readonly ttlMs = DEFAULT_TTL_MS) {}

  set(session: AuthSession): void {
    this.sessions.set(session.state, session);
    this.purgeExpired();
  }

  consume(state: string): AuthSession | undefined {
    this.purgeExpired();
    const session = this.sessions.get(state);
    if (!session) {
      return undefined;
    }
    this.sessions.delete(state);
    if (Date.now() - session.createdAt > this.ttlMs) {
      return undefined;
    }
    return session;
  }

  clear(): void {
    this.sessions.clear();
  }

  private purgeExpired(): void {
    const now = Date.now();
    for (const [key, session] of this.sessions.entries()) {
      if (now - session.createdAt > this.ttlMs) {
        this.sessions.delete(key);
      }
    }
  }
}
