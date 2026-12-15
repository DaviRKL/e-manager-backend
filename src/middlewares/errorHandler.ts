import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { isTranslationKey, translate, type Locale, type TranslationKey } from '../i18n';
import { AppError, type ErrorDetails } from '../utils/AppError';
import { resolveLocale } from './localeMiddleware';

interface ErrorResponseBody {
  message: string;
  code: TranslationKey;
  details?: ErrorDetails;
}

interface MongoDuplicateError {
  code: number;
  keyPattern?: Record<string, unknown>;
}

interface JsonSyntaxError extends SyntaxError {
  status: number;
  body: unknown;
}

function isMongoDuplicateError(error: unknown): error is MongoDuplicateError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'number' &&
    error.code === 11000
  );
}

function isJsonSyntaxError(error: unknown): error is JsonSyntaxError {
  return (
    error instanceof SyntaxError &&
    'status' in error &&
    error.status === 400 &&
    'body' in error
  );
}

function formatZodDetails(error: ZodError, locale: Locale): ErrorDetails {
  const details: ErrorDetails = {};

  for (const issue of error.issues) {
    const pathKey = issue.path.length > 0 ? issue.path.join('.') : 'root';
    const localizedMessage = isTranslationKey(issue.message)
      ? translate(locale, issue.message)
      : issue.message;
    const existing = details[pathKey];
    if (existing) {
      existing.push(localizedMessage);
    } else {
      details[pathKey] = [localizedMessage];
    }
  }

  return details;
}

/**
 * Global Express error handler returning localized `{ message, code, details? }` JSON responses.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const locale = req.locale ?? resolveLocale(req);

  if (err instanceof AppError) {
    const body: ErrorResponseBody = {
      message: translate(locale, err.code),
      code: err.code,
      ...(err.details !== undefined ? { details: err.details } : {}),
    };
    res.status(err.statusCode).json(body);
    return;
  }

  if (err instanceof ZodError) {
    const body: ErrorResponseBody = {
      message: translate(locale, 'VALIDATION_ERROR'),
      code: 'VALIDATION_ERROR',
      details: formatZodDetails(err, locale),
    };
    res.status(400).json(body);
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    const body: ErrorResponseBody = {
      message: translate(locale, 'INVALID_ID'),
      code: 'INVALID_ID',
    };
    res.status(400).json(body);
    return;
  }

  if (isMongoDuplicateError(err)) {
    const isSkuConflict =
      err.keyPattern !== undefined && Object.prototype.hasOwnProperty.call(err.keyPattern, 'sku');
    const code: TranslationKey = isSkuConflict ? 'DUPLICATE_SKU' : 'DUPLICATE_KEY';
    const body: ErrorResponseBody = {
      message: translate(locale, code),
      code,
    };
    res.status(409).json(body);
    return;
  }

  if (isJsonSyntaxError(err)) {
    const body: ErrorResponseBody = {
      message: translate(locale, 'INVALID_JSON'),
      code: 'INVALID_JSON',
    };
    res.status(400).json(body);
    return;
  }

  console.error('Unhandled error:', err);
  const body: ErrorResponseBody = {
    message: translate(locale, 'INTERNAL_SERVER_ERROR'),
    code: 'INTERNAL_SERVER_ERROR',
  };
  res.status(500).json(body);
}
