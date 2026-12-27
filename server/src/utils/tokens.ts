import jwt from 'jsonwebtoken';
import { env } from '../config/env.ts';

const EXPIRES_IN = '7d';

export function signToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, { algorithm: 'HS256', subject: userId, expiresIn: EXPIRES_IN });
}

/** Returns the user id, or null when the token is missing a subject, expired or forged. */
export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    return typeof payload === 'object' && payload.sub ? payload.sub : null;
  } catch {
    return null;
  }
}
