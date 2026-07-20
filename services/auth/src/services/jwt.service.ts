import {
  SignJWT,
  jwtVerify,
  importPKCS8,
  importSPKI,
  createRemoteJWKSet,
  type JWTPayload,
  type KeyLike,
} from 'jose';
import type { AppConfig } from '../config';
import type { ServiceJwtClaims } from '../types/auth.types';

export class JwtService {
  private privateKeyPromise: Promise<KeyLike> | null = null;
  private publicKeyPromise: Promise<KeyLike> | null = null;
  private remoteJwks: ReturnType<typeof createRemoteJWKSet> | null = null;

  constructor(private readonly config: AppConfig) {}

  private async getPrivateKey(): Promise<KeyLike> {
    if (!this.privateKeyPromise) {
      this.privateKeyPromise = importPKCS8(this.config.privateKeyPem, 'RS256');
    }
    return this.privateKeyPromise;
  }

  private async getPublicKey(): Promise<KeyLike> {
    if (!this.publicKeyPromise) {
      this.publicKeyPromise = importSPKI(this.config.publicKeyPem, 'RS256');
    }
    return this.publicKeyPromise;
  }

  /** Sign an application JWT after successful IdP authentication. */
  async signAccessToken(claims: ServiceJwtClaims): Promise<{ token: string; expiresIn: number }> {
    const privateKey = await this.getPrivateKey();
    const expiresIn = this.config.JWT_ACCESS_TTL_SECONDS;
    const token = await new SignJWT({
      email: claims.email,
      email_verified: claims.email_verified,
      name: claims.name,
      preferred_username: claims.preferred_username,
      lcdrmp_roles: claims.lcdrmp_roles,
      scope: claims.scope,
      sid: claims.sid,
    })
      .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
      .setSubject(claims.sub)
      .setIssuer(this.config.JWT_ISSUER)
      .setAudience(this.config.JWT_AUDIENCE)
      .setIssuedAt()
      .setExpirationTime(`${expiresIn}s`)
      .sign(privateKey);

    return { token, expiresIn };
  }

  /** Validate a service-issued JWT (signature, iss, aud, exp). */
  async verifyAccessToken(token: string): Promise<JWTPayload & ServiceJwtClaims> {
    const publicKey = await this.getPublicKey();
    const { payload } = await jwtVerify(token, publicKey, {
      issuer: this.config.JWT_ISSUER,
      audience: this.config.JWT_AUDIENCE,
      algorithms: ['RS256'],
    });

    if (typeof payload.sub !== 'string' || !payload.sub) {
      throw new Error('Token missing subject');
    }

    const roles = Array.isArray(payload.lcdrmp_roles)
      ? payload.lcdrmp_roles.filter((r): r is string => typeof r === 'string')
      : [];

    return {
      ...payload,
      sub: payload.sub,
      lcdrmp_roles: roles,
      scope: typeof payload.scope === 'string' ? payload.scope : '',
    };
  }

  /**
   * Validate a Keycloak-issued refresh token JWT (signature via JWKS + exp).
   * Opaque refresh tokens are accepted structurally and validated by Keycloak on refresh.
   */
  async validateRefreshTokenShape(refreshToken: string): Promise<void> {
    if (!refreshToken || typeof refreshToken !== 'string') {
      throw new Error('Refresh token is required');
    }
    if (refreshToken.length < 20 || refreshToken.length > 8192) {
      throw new Error('Refresh token length is invalid');
    }

    // JWT-shaped refresh tokens: verify signature + expiration via Keycloak JWKS
    const parts = refreshToken.split('.');
    if (parts.length === 3) {
      if (!this.remoteJwks) {
        this.remoteJwks = createRemoteJWKSet(new URL(this.config.keycloakJwksUrl));
      }
      await jwtVerify(refreshToken, this.remoteJwks, {
        issuer: this.config.keycloakIssuer,
        algorithms: ['RS256', 'ES256', 'PS256'],
      });
    }
    // Opaque tokens: Keycloak token endpoint validates on use
  }
}
