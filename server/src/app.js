import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { resolveBackendPort, validateEnvironment } from './config/env.js';
import {
  buildAllowedOrigins,
  isOriginAllowed,
  sanitizeNoSqlMiddleware,
} from './middleware/security.js';
import { createApiRouter, UPLOADS_DIR } from './routes/apiRoutes.js';
import { portfolioStore } from './services/store.js';

export async function createApiApp({ port = resolveBackendPort() } = {}) {
  validateEnvironment();
  await portfolioStore.init();

  const app = express();
  app.set('trust proxy', 1);

  // Security headers compatible with cross-origin Vercel deployment & iframe previews
  app.use(
    helmet({
      frameguard: false,
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // Strict CORS allowlist (never wildcard '*' on credentialed endpoints)
  const allowedOrigins = buildAllowedOrigins(port);
  app.use(
    cors({
      origin: (origin, callback) => {
        if (isOriginAllowed(origin, allowedOrigins)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(sanitizeNoSqlMiddleware);

  // Ensure store/DB stays ready across serverless invocations
  app.use(async (_req, _res, next) => {
    try {
      await portfolioStore.init();
      next();
    } catch (err) {
      next(err);
    }
  });

  // Serve validated local uploads in non-serverless development
  if (process.env.VERCEL !== '1') {
    app.use(
      '/uploads',
      express.static(UPLOADS_DIR, {
        dotfiles: 'deny',
        index: false,
      })
    );
  }

  // Mount REST API
  app.use('/api', createApiRouter());

  // Dynamic SEO endpoints (/robots.txt & /sitemap.xml)
  const resolvePublicBaseUrl = (req) => {
    const configured = (process.env.CLIENT_URL || process.env.APP_URL || '').trim();
    if (configured && configured !== 'MY_APP_URL') {
      try {
        const parsed = new URL(configured);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          return parsed.origin;
        }
      } catch {
        // Fallback to request origin below
      }
    }
    const host = (req.get('host') || `localhost:${port}`).replace(/[^a-zA-Z0-9.:-]/g, '');
    const proto = req.protocol === 'https' ? 'https' : 'http';
    return `${proto}://${host}`;
  };

  const escapeXml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolvePublicBaseUrl(req);
    res.type('text/plain; charset=utf-8').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/admin',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolvePublicBaseUrl(req);
    const state = portfolioStore.getState();
    const today = new Date().toISOString().slice(0, 10);
    const urls = [
      { loc: `${baseUrl}/`, lastmod: state.profile.updatedAt?.slice(0, 10) || today, priority: '1.0' },
      ...state.projects
        .filter((p) => p.published)
        .map((p) => ({
          loc: `${baseUrl}/projects/${encodeURIComponent(p.slug)}`,
          lastmod: (p.updatedAt || today).slice(0, 10),
          priority: p.featured ? '0.9' : '0.8',
        })),
    ];

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (u) =>
          `  <url><loc>${escapeXml(u.loc)}</loc><lastmod>${escapeXml(u.lastmod)}</lastmod><priority>${u.priority}</priority></url>`
      ),
      '</urlset>',
    ].join('\n');

    res.type('application/xml; charset=utf-8').send(xml);
  });

  // Root status endpoint when visiting backend directly (http://localhost:5000 or Vercel backend URL)
  app.get('/', (_req, res) => {
    const dbStatus = portfolioStore.getDatabaseStatus();
    res.json({
      service: 'Onkar Portfolio Express + MongoDB API',
      environment: process.env.NODE_ENV || 'development',
      runtime: process.env.VERCEL === '1' ? 'vercel-serverless' : 'node-express',
      port: process.env.VERCEL === '1' ? null : port,
      database: dbStatus,
      health: '/api/health',
      portfolio: '/api/portfolio',
    });
  });

  // Centralized API error handler
  app.use('/api', (err, _req, res, _next) => {
    const message = err instanceof Error ? err.message : 'An unexpected server error occurred.';
    const status =
      err?.statusCode ||
      (message.includes('Only JPG') || message.includes('File too large') || message.includes('LIMIT_FILE_SIZE')
        ? 400
        : 500);
    res.status(status).json({
      error: status < 500 ? message : 'An unexpected server error occurred.',
    });
  });

  return app;
}
