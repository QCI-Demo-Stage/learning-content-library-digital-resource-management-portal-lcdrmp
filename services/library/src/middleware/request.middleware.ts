import type { Request, Response, NextFunction } from 'express';
import { ZodError, type ZodSchema } from 'zod';
import { isAppError } from '../utils/errors';
import { randomId } from '../utils/ids';
import type { Logger } from '../utils/logger';
import type { AppConfig } from '../config';

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      actorId?: string | null;
      actorRoles?: string[];
    }
  }
}

export function requestContextMiddleware(logger: Logger, config: AppConfig) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const requestId = (req.headers['x-request-id'] as string) || randomId(16);
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    const actorHeader = req.headers['x-actor-id'];
    req.actorId =
      typeof actorHeader === 'string' && actorHeader.trim() ? actorHeader.trim() : null;

    const rolesHeader = req.headers['x-actor-roles'];
    if (typeof rolesHeader === 'string' && rolesHeader.trim()) {
      req.actorRoles = rolesHeader
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean);
    } else if (config.NODE_ENV !== 'production' && config.defaultDevRoles.length > 0) {
      // Local/dev convenience only — production must supply X-Actor-Roles from gateway/IAM
      req.actorRoles = [...config.defaultDevRoles];
    } else {
      req.actorRoles = [];
    }

    if (
      config.REQUIRE_ACTOR_HEADER &&
      req.method !== 'GET' &&
      req.method !== 'HEAD' &&
      req.method !== 'OPTIONS' &&
      !req.path.endsWith('/health') &&
      !req.actorId
    ) {
      res.status(400).json({
        error: 'actor_required',
        error_description: 'X-Actor-Id header is required for mutating requests',
      });
      return;
    }

    const started = Date.now();
    res.on('finish', () => {
      logger.info('HTTP request completed', {
        requestId,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        durationMs: Date.now() - started,
        actorId: req.actorId,
        roles: req.actorRoles,
        action: 'http.request',
        result: res.statusCode < 400 ? 'success' : 'error',
      });
    });

    next();
  };
}

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        res.status(400).json({
          error: 'validation_error',
          error_description: 'Request body failed validation',
          details: err.flatten(),
        });
        return;
      }
      next(err);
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
    if (isAppError(err)) {
      logger.warn('Application error', {
        requestId: req.requestId,
        action: 'http.app_error',
        result: 'error',
        status: err.status,
        code: err.code,
        message: err.message,
      });
      if (!res.headersSent) {
        res.status(err.status).json({
          error: err.code,
          error_description: err.message,
          ...(err.details ? { details: err.details } : {}),
        });
      }
      return;
    }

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

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    void fn(req, res, next).catch(next);
  };
}
