import type { RequestHandler } from 'express';
import { databaseStatus } from '../config/db.ts';

export const getHealth: RequestHandler = (_req, res) => {
  const database = databaseStatus();
  const healthy = database === 'connected';
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    database,
    uptimeSeconds: Math.round(process.uptime()),
  });
};
