import { env } from './src/config/env.js';
import { connectDB, disconnectDB } from './src/config/db.js';
import { createApp } from './src/app.js';

async function start() {
  await connectDB();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.info(`[api] listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = (signal) => {
    console.info(`[api] ${signal} received, shutting down`);
    server.close(async () => {
      await disconnectDB().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

process.on('unhandledRejection', (reason) => {
  console.error('[api] unhandled rejection:', reason);
});

start().catch((err) => {
  console.error('[api] failed to start:', err);
  process.exit(1);
});
