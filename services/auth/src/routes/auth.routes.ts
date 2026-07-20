import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import type { KeycloakService } from '../services/keycloak.service';
import type { JwtService } from '../services/jwt.service';
import type { AuthSessionStore } from '../services/session.store';
import { extractNonce, mapIdpClaimsToServiceClaims } from '../services/claims.mapper';
import { pkceChallengeS256, randomUrlSafe, safeEqual } from '../utils/crypto';
import type { Logger } from '../utils/logger';

export interface AuthRouterDeps {
  keycloak: KeycloakService;
  jwtService: JwtService;
  sessionStore: AuthSessionStore;
  logger: Logger;
}

const refreshBodySchema = z.object({
  refresh_token: z.string().min(20).max(8192),
});

export function createAuthRouter(deps: AuthRouterDeps): Router {
  const router = Router();
  const { keycloak, jwtService, sessionStore, logger } = deps;

  /**
   * GET /login
   * Initiates OIDC Authorization Code + PKCE flow by redirecting to Keycloak.
   */
  router.get('/login', (req: Request, res: Response) => {
    const state = randomUrlSafe(32);
    const nonce = randomUrlSafe(32);
    const codeVerifier = randomUrlSafe(48);
    const codeChallenge = pkceChallengeS256(codeVerifier);

    sessionStore.set({
      state,
      nonce,
      codeVerifier,
      createdAt: Date.now(),
    });

    const authorizationUrl = keycloak.buildAuthorizationUrl({
      state,
      nonce,
      codeChallenge,
    });

    logger.info('Initiating OIDC login', {
      requestId: req.requestId,
      action: 'auth.login',
      result: 'redirect',
    });

    res.redirect(302, authorizationUrl);
  });

  /**
   * GET /token
   * Handles authorization code callback, exchanges code at Keycloak,
   * and returns a service-signed JWT.
   */
  router.get('/token', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const error = typeof req.query.error === 'string' ? req.query.error : undefined;
      if (error) {
        const description =
          typeof req.query.error_description === 'string'
            ? req.query.error_description
            : 'Authorization denied';
        logger.warn('OIDC provider returned error', {
          requestId: req.requestId,
          action: 'auth.token',
          result: 'denied',
          error,
        });
        res.status(400).json({ error, error_description: description });
        return;
      }

      const code = typeof req.query.code === 'string' ? req.query.code : undefined;
      const state = typeof req.query.state === 'string' ? req.query.state : undefined;

      if (!code || !state) {
        res.status(400).json({
          error: 'invalid_request',
          error_description: 'Missing code or state parameter',
        });
        return;
      }

      const session = sessionStore.consume(state);
      if (!session) {
        res.status(400).json({
          error: 'invalid_state',
          error_description: 'State is invalid or expired',
        });
        return;
      }

      const tokenSet = await keycloak.exchangeAuthorizationCode({
        code,
        codeVerifier: session.codeVerifier,
      });

      const idNonce = extractNonce(tokenSet.id_token);
      if (idNonce && !safeEqual(idNonce, session.nonce)) {
        logger.warn('Nonce mismatch on token exchange', {
          requestId: req.requestId,
          action: 'auth.token',
          result: 'denied',
        });
        res.status(400).json({
          error: 'invalid_nonce',
          error_description: 'ID token nonce mismatch',
        });
        return;
      }

      const claims = mapIdpClaimsToServiceClaims(
        tokenSet.id_token,
        tokenSet.access_token,
        tokenSet.scope,
      );

      const { token, expiresIn } = await jwtService.signAccessToken(claims);

      logger.info('Issued service access token', {
        requestId: req.requestId,
        action: 'auth.token',
        result: 'success',
        sub: claims.sub,
      });

      res.status(200).json({
        access_token: token,
        token_type: 'Bearer',
        expires_in: expiresIn,
        refresh_token: tokenSet.refresh_token,
        refresh_expires_in: tokenSet.refresh_expires_in,
        scope: claims.scope,
        lcdrmp_roles: claims.lcdrmp_roles,
      });
    } catch (err) {
      next(err);
    }
  });

  /**
   * POST /refresh
   * Validates refresh token shape/signature/expiry and obtains a new access token.
   */
  router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = refreshBodySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'invalid_request',
          error_description: 'refresh_token is required',
        });
        return;
      }

      const { refresh_token: refreshToken } = parsed.data;

      try {
        await jwtService.validateRefreshTokenShape(refreshToken);
      } catch (validationError) {
        logger.warn('Refresh token validation failed', {
          requestId: req.requestId,
          action: 'auth.refresh',
          result: 'denied',
          reason:
            validationError instanceof Error ? validationError.message : 'validation_failed',
        });
        res.status(401).json({
          error: 'invalid_grant',
          error_description: 'Refresh token is invalid or expired',
        });
        return;
      }

      const tokenSet = await keycloak.refreshTokens(refreshToken);
      const claims = mapIdpClaimsToServiceClaims(
        tokenSet.id_token,
        tokenSet.access_token,
        tokenSet.scope,
      );
      const { token, expiresIn } = await jwtService.signAccessToken(claims);

      logger.info('Refreshed service access token', {
        requestId: req.requestId,
        action: 'auth.refresh',
        result: 'success',
        sub: claims.sub,
      });

      res.status(200).json({
        access_token: token,
        token_type: 'Bearer',
        expires_in: expiresIn,
        refresh_token: tokenSet.refresh_token ?? refreshToken,
        refresh_expires_in: tokenSet.refresh_expires_in,
        scope: claims.scope,
        lcdrmp_roles: claims.lcdrmp_roles,
      });
    } catch (err) {
      const typed = err as Error & { status?: number; code?: string };
      if (typed.status && typed.status >= 400 && typed.status < 500) {
        res.status(401).json({
          error: typed.code || 'invalid_grant',
          error_description: typed.message || 'Refresh failed',
        });
        return;
      }
      next(err);
    }
  });

  return router;
}
