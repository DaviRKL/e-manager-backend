import type { TranslationKey } from '../i18n';

export type ErrorDetails = Record<string, string[]>;

/**
 * Domain error carrying an HTTP status code, i18n translation key, and optional field details.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: TranslationKey;
  public readonly details?: ErrorDetails;

  constructor(statusCode: number, code: TranslationKey, details?: ErrorDetails) {
    super(code);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    if (details !== undefined) {
      this.details = details;
    }
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
