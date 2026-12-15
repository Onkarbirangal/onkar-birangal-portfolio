import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApiApp } from './app.js';
import { disconnectDatabase } from './config/database.js';
import { loadEnvironment, resolveBackendPort } from './config/env.js';
import { portfolioStore } from './services/store.js';

loadEnvironment();

export async function startApiServer(port = resolveBackendPort()) {
  const app = await createApiApp({ port });
  const httpServer = http.createServer(app);

  await new Promise((resolve) => {
    httpServer.listen(port, '0.0.0.0', () => {
      const dbStatus = portfolioStore.getDatabaseStatus();
      console.log(
        `[Backend API] Express server running on http://localhost:${port} | Health: http://localhost:${port}/api/health | DB Health: http://localhost:${port}/api/health/database | DB: ${dbStatus.status} (${dbStatus.name})`
      );
      resolve();
    });
  });

  const gracefulShutdown = async (signal) => {
    console.log(`[Backend API] Received ${signal}, shutting down cleanly...`);
    httpServer.close(async () => {
      try {
        await disconnectDatabase();
      } catch {
        // Ignore disconnect errors during exit
      }
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 3000).unref();
  };

  process.once('SIGINT', () => gracefulShutdown('SIGINT'));
  process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));

  return { app, httpServer, port };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  startApiServer().catch((err) => {
    console.error('[Backend API] Fatal startup error:', err);
    process.exit(1);
  });
}
