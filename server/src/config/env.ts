import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

// Resolves to server/.env from both src/config and dist/config.
const envFile = join(import.meta.dirname, '..', '..', '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const envSchema = z.object({
  NODE_ENV: z.string().default('development'),
  MONGODB_URI: z
    .string({ error: 'is required' })
    .regex(/^mongodb(\+srv)?:\/\//, 'must start with mongodb:// or mongodb+srv://')
    .refine((uri) => !/[<>]/.test(uri), 'still contains <placeholders> from .env.example'),
  JWT_SECRET: z.string({ error: 'is required' }).min(32, 'must be at least 32 characters'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  // Render sets RENDER_EXTERNAL_URL itself; set CLIENT_URL only for a custom domain.
  CLIENT_URL: z
    .url()
    .default(process.env['RENDER_EXTERNAL_URL'] ?? 'http://localhost:4200')
    .transform((url) => new URL(url).origin),
  SEED_PASSWORD: z.string().min(8).max(72).optional(),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment. Check server/.env (see .env.example):');
  for (const issue of parsed.error.issues) console.error(`  - ${issue.path.join('.')} ${issue.message}`);
  process.exit(1);
}

export const env = parsed.data;
