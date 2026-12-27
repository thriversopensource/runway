import { Router } from 'express';
import { getMe, login, loginSchema, register, registerSchema } from '../controllers/auth.controller.ts';
import { requireAuth } from '../middleware/auth.ts';
import { loginLimit, registerLimit } from '../middleware/rate-limit.ts';
import { validateBody } from '../middleware/validate.ts';

export const authRoutes = Router()
  .post('/register', validateBody(registerSchema), registerLimit, register)
  .post('/login', validateBody(loginSchema), loginLimit, login)
  .get('/me', requireAuth, getMe);
