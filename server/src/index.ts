import { createApp } from './app.ts';
import { connectDatabase, disconnectDatabase } from './config/db.ts';
import { env } from './config/env.ts';

try {
  await connectDatabase();
} catch (err) {
  console.error('Could not connect to MongoDB:', err instanceof Error ? err.message : err);
  console.error('On Atlas, check the username and password in MONGODB_URI and that Network Access allows your IP.');
  process.exit(1);
}

const server = createApp().listen(env.PORT, (err?: Error) => {
  if (err) {
    console.error(`Could not listen on port ${env.PORT}:`, err.message);
    process.exit(1);
  }
  console.log(`Runway API listening on http://localhost:${env.PORT}/api/v1`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close(() => void disconnectDatabase().finally(() => process.exit(0)));
    server.closeIdleConnections();
  });
}
