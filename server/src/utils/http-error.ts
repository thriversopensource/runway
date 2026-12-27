export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const unauthorized = (message = 'Sign in to continue.') => new HttpError(401, 'UNAUTHORIZED', message);
export const forbidden = (message = 'Your workspace role does not allow this action.') =>
  new HttpError(403, 'INSUFFICIENT_ROLE', message);
export const notFound = (resource: string) => new HttpError(404, 'NOT_FOUND', `${resource} not found.`);
export const conflict = (code: string, message: string) => new HttpError(409, code, message);
