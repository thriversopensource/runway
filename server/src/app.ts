import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { clientApp } from './client-app.ts';
import { env } from './config/env.ts';
import { errorHandler, notFoundHandler } from './middleware/error-handler.ts';
import { authRoutes } from './routes/auth.routes.ts';
import { healthRoutes } from './routes/health.routes.ts';
import { projectRoutes } from './routes/projects.routes.ts';
import { taskRoutes } from './routes/tasks.routes.ts';

export function createApp(): express.Express {
  const app = express();
  // In production the host's reverse proxy sits in front and reports the visitor's address.
  if (env.NODE_ENV === 'production') app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          'font-src': ["'self'", 'https://fonts.gstatic.com'],
          // Markdown descriptions may embed images from other sites.
          'img-src': ["'self'", 'data:', 'https:'],
        },
      },
    }),
  );
  app.use(cors({ origin: env.CLIENT_URL }));
  app.use(express.json({ limit: '256kb' }));

  app.use('/api/v1/health', healthRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/projects', projectRoutes);
  app.use('/api/v1/tasks', taskRoutes);

  const client = clientApp();
  if (client) app.use(client);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
