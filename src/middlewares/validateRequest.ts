import type { NextFunction, Request, Response } from 'express';
import type { z } from 'zod';

export interface RequestValidationSchemas {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
}

/**
 * Validates `req.params`, `req.query`, and `req.body` against Zod schemas and forwards `ZodError` to `errorHandler`.
 */
export function validateRequest(schemas: RequestValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.params) {
        schemas.params.parse(req.params);
      }

      if (schemas.query) {
        schemas.query.parse(req.query);
      }

      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }

      next();
    } catch (error: unknown) {
      next(error);
    }
  };
}
