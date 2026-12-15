import rateLimit from 'express-rate-limit';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '../services/authService.js';

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

export const contactRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages sent recently. Please try again later.' },
});

export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many AI requests right now. Please wait a few minutes and try again.' },
});

// Recursively strips MongoDB operator keys ($ne, $gt, $where, dotted paths) to prevent NoSQL injection
function stripDangerousKeys(value) {
  if (Array.isArray(value)) {
    return value.map((item) => stripDangerousKeys(item));
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = stripDangerousKeys(val);
    }
    return clean;
  }
  return value;
}

export function sanitizeNoSqlMiddleware(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = stripDangerousKeys(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    for (const key of Object.keys(req.query)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete req.query[key];
      } else if (typeof req.query[key] === 'object' && req.query[key] !== null) {
        req.query[key] = stripDangerousKeys(req.query[key]);
      }
    }
  }
  next();
}

export function buildAllowedOrigins(port = 5000) {
  const vercelUrl = process.env.VERCEL_URL?.trim();
  const vercelBranchUrl = process.env.VERCEL_BRANCH_URL?.trim();
  const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();

  const configured = [
    process.env.APP_URL,
    process.env.CLIENT_URL,
    vercelUrl ? (vercelUrl.startsWith('http') ? vercelUrl : `https://${vercelUrl}`) : null,
    vercelBranchUrl
      ? vercelBranchUrl.startsWith('http')
        ? vercelBranchUrl
        : `https://${vercelBranchUrl}`
      : null,
    vercelProdUrl
      ? vercelProdUrl.startsWith('http')
        ? vercelProdUrl
        : `https://${vercelProdUrl}`
      : null,
    ...(process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : []),
    `http://localhost:${port}`,
    `http://127.0.0.1:${port}`,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5000',
    'http://127.0.0.1:5000',
  ];

  return new Set(
    configured
      .map((o) => (typeof o === 'string' ? o.trim().replace(/\/$/, '') : ''))
      .filter(Boolean)
  );
}

export function isOriginAllowed(origin, allowedOrigins) {
  if (!origin) return true;
  const normalized = origin.trim().replace(/\/$/, '');
  return allowedOrigins.has(normalized);
}

export function extractAuthToken(req) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return { token, source: 'bearer' };
  }
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.trim()) {
    return { token: cookieToken.trim(), source: 'cookie' };
  }
  return { token: null, source: null };
}

export function requireAdminAuth(req, res, next) {
  const { token, source } = extractAuthToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  // CSRF check for cookie-authenticated state-changing requests
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase());
  if (source === 'cookie' && isMutation) {
    const hasCustomHeader = Boolean(req.headers['x-requested-with']);
    const origin = req.headers.origin;
    const allowedOrigins = buildAllowedOrigins();
    const originValid = origin ? isOriginAllowed(origin, allowedOrigins) : false;
    if (!hasCustomHeader && !originValid) {
      res.status(403).json({ error: 'Cross-site request verification failed.' });
      return;
    }
  }

  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.adminEmail = payload.sub;
  next();
}
