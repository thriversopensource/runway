import type { Request } from 'express';
import { rateLimit } from 'express-rate-limit';
import { HttpError } from '../utils/http-error.ts';

const MINUTE = 60_000;

/** Failed sign-ins per account, whatever address they come from. Run after validateBody. */
export const loginLimit = rateLimit({
  windowMs: 15 * MINUTE,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req: Request) => (req.body as { email: string }).email,
  handler: (_req, _res, next) =>
    next(new HttpError(429, 'TOO_MANY_ATTEMPTS', 'Too many failed sign-ins. Try again in 15 minutes.')),
});

/** New accounts per IP address. */
export const registerLimit = rateLimit({
  windowMs: 60 * MINUTE,
  limit: 30,
  skipFailedRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(new HttpError(429, 'TOO_MANY_ATTEMPTS', 'Too many new accounts from this network. Try again in an hour.')),
});
