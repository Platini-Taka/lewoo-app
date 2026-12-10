/**
 * Errors every repository may throw, simulated or HTTP.
 * Screens map `code` to a translated message; they never show raw error text.
 */
export type AppErrorCode =
  | 'network'
  | 'not_found'
  | 'invalid_input'
  | 'limit_reached'
  | 'invalid_credentials'
  | 'invalid_code'
  | 'unauthorized'
  /** The watch must be online for this action. */
  | 'watch_offline'
  /** The watch model does not support this feature. */
  | 'unsupported';

export class AppError extends Error {
  readonly code: AppErrorCode;
  /** Optional machine-readable detail, e.g. { limit: 3 }. */
  readonly details?: Record<string, string | number>;

  constructor(code: AppErrorCode, message?: string, details?: Record<string, string | number>) {
    super(message ?? code);
    this.name = 'AppError';
    this.code = code;
    this.details = details;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
