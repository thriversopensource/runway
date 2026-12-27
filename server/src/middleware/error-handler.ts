import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../utils/http-error.ts';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, 'NOT_FOUND', `No route for ${req.method} ${req.path}.`));
};

function toHttpError(err: unknown): HttpError {
  if (err instanceof HttpError) return err;
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }));
    return new HttpError(400, 'VALIDATION_ERROR', details[0]?.message ?? 'Invalid request.', details);
  }
  if (typeof err === 'object' && err !== null) {
    const { code, type } = err as { code?: unknown; type?: unknown };
    if (code === 11000) return new HttpError(409, 'DUPLICATE', 'That record already exists.');
    if (type === 'entity.parse.failed') return new HttpError(400, 'INVALID_JSON', 'Request body is not valid JSON.');
    if (type === 'entity.too.large') return new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large.');
  }
  console.error(err);
  return new HttpError(500, 'INTERNAL_ERROR', 'Something went wrong. Please try again.');
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const { status, code, message, details } = toHttpError(err);
  res.status(status).json({ error: { code, message, ...(details === undefined ? {} : { details }) } });
};
