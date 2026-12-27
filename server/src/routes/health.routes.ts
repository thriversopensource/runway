import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.ts';

export const healthRoutes = Router().get('/', getHealth);
