import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import express, { Router } from 'express';
import { env } from './config/env.ts';

// Resolves to client/dist/client/browser from both src/ and dist/.
const CLIENT_DIR = join(import.meta.dirname, '..', '..', 'client', 'dist', 'client', 'browser');
const INDEX_FILE = join(CLIENT_DIR, 'index.html');
const PREVIEW_IMAGE = '/assets/brand/runway-og-social-card.png';

/** Serves the built Angular app, or returns null when it has not been built (as in development). */
export function clientApp(): Router | null {
  if (!existsSync(INDEX_FILE)) return null;

  // Link previews need an absolute image address, which is only known at run time.
  const html = readFileSync(INDEX_FILE, 'utf8').replace(
    `content="${PREVIEW_IMAGE}"`,
    `content="${env.CLIENT_URL}${PREVIEW_IMAGE}"`,
  );

  const router = Router();
  router.use(
    express.static(CLIENT_DIR, {
      index: false,
      setHeaders: (res, path) => {
        // Angular puts a content hash in these names, so a changed file always gets a new one.
        const hashed = /-[\w-]{8}\.(js|css)$/.test(path);
        res.setHeader('Cache-Control', hashed ? 'public, max-age=31536000, immutable' : 'public, max-age=3600');
      },
    }),
  );
  // Every other page address belongs to the Angular router. Missing files still get a 404.
  router.use((req, res, next) => {
    const isPage = req.method === 'GET' || req.method === 'HEAD';
    if (!isPage || req.path.startsWith('/api/') || extname(req.path)) {
      next();
      return;
    }
    res.set('Cache-Control', 'no-cache').type('html').send(html);
  });
  return router;
}
