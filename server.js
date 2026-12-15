import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { loadEnvironment, resolveBackendPort } from './server/src/config/env.js';
import { startApiServer } from './server/src/server.js';

loadEnvironment();

const __rootDir = path.dirname(fileURLToPath(import.meta.url));
const API_PORT = resolveBackendPort();
const FRONTEND_PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function proxyToApiServer(req, res) {
  const proxyReq = http.request(
    {
      hostname: '127.0.0.1',
      port: API_PORT,
      path: req.originalUrl,
      method: req.method,
      headers: {
        ...req.headers,
        host: req.headers.host || `localhost:${FRONTEND_PORT}`,
      },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    }
  );

  proxyReq.on('error', (err) => {
    console.error('[Proxy] Error forwarding request to API server:', err.message);
    if (!res.headersSent) {
      res.status(502).json({ error: `Backend API server on port ${API_PORT} is unavailable.` });
    }
  });

  req.pipe(proxyReq, { end: true });
}

async function bootstrap() {
  await startApiServer(API_PORT);

  const webApp = express();
  webApp.set('trust proxy', 1);

  webApp.use('/api', proxyToApiServer);
  webApp.use('/uploads', proxyToApiServer);
  webApp.get('/robots.txt', proxyToApiServer);
  webApp.get('/sitemap.xml', proxyToApiServer);

  const webServer = http.createServer(webApp);
  const clientDistDir = path.resolve(__rootDir, 'client', 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      configFile: path.resolve(__rootDir, 'client', 'vite.config.js'),
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        ws: { server: webServer },
      },
      appType: 'spa',
    });
    webApp.use(vite.middlewares);
  } else if (fs.existsSync(clientDistDir)) {
    webApp.use(express.static(clientDistDir));
    webApp.get('*', (_req, res) => {
      res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  }

  webServer.listen(FRONTEND_PORT, '0.0.0.0', () => {
    console.log(
      `[Web Server] Portfolio running on http://0.0.0.0:${FRONTEND_PORT} (proxying /api -> http://127.0.0.1:${API_PORT})`
    );
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap] Fatal startup error:', err);
  process.exit(1);
});
