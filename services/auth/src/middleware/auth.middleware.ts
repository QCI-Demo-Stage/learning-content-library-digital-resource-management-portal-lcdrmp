import type { Request, Response, NextFunction } from 'express';
import type { JwtService } from '../services/jwt.service';
import type { Logger } from '../utils/logger';
import { randomUrlSafe } from '../utils/crypto';

export function requestContextMiddleware(logger: Logger) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const requestId = (req.headers['x-request-id'] as string) || randomUrlSafe(16);
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    const started = Date.now();
    res.on('finish', () => {
      logger.info('HTTP request completed', {
        requestId,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        durationMs: Date.now() - started,
        action: 'http.request',
        result: res.statusCode < 400 ? 'success' : 'error',
      });
    });

    next();
  };
}

/**
 * JWT Bearer authentication middleware.
 * Rejects missing, invalid, or expired service-issued tokens.
 */
export function createAuthMiddleware(jwtService: JwtService, logger: Logger) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const header = req.headers.authorization;
      if (!header || !header.startsWith('Bearer ')) {
        res.status(401).json({
          error: 'unauthorized',
          error_description: 'Missing or invalid Authorization header',
        });
        return;
      }

      const token = header.slice('Bearer '.length).trim();
      if (!token) {
        res.status(401).json({
          error: 'unauthorized',
          error_description: 'Missing bearer token',
        });
        return;
      }

      const payload = await jwtService.verifyAccessToken(token);
      req.user = {
        sub: payload.sub,
        email: typeof payload.email === 'string' ? payload.email : undefined,
        email_verified:
          typeof payload.email_verified === 'boolean' ? payload.email_verified : undefined,
        name: typeof payload.name === 'string' ? payload.name : undefined,
        preferred_username:
          typeof payload.preferred_username === 'string'
            ? payload.preferred_username
            : undefined,
        lcdrmp_roles: payload.lcdrmp_roles,
        scope: payload.scope,
      };
      next();
    } catch (err) {
      logger.warn('JWT validation failed', {
        requestId: req.requestId,
        action: 'auth.validate',
        result: 'denied',
        reason: err instanceof Error ? err.message : 'unknown',
      });
      res.status(401).json({
        error: 'invalid_token',
        error_description: 'Token is invalid or expired',
      });
    }
  };
}

export function errorHandler(logger: Logger) {
  return (
    err: Error & { status?: number; code?: string },
    req: Request,
    res: Response,
    _next: NextFunction,
  ): void => {
    const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
    logger.error('Unhandled error', {
      requestId: req.requestId,
      action: 'http.error',
      result: 'error',
      status,
      message: err.message,
    });

    if (res.headersSent) {
      return;
    }

    res.status(status).json({
      error: err.code || (status >= 500 ? 'server_error' : 'bad_request'),
      error_description:
        status >= 500 ? 'An unexpected error occurred' : err.message || 'Bad request',
    });
  };
}
