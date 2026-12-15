import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { isPlaceholderSecret } from '../config/env.js';

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_SECONDS = 60 * 60 * 12; // 12 hours
export const AUTH_COOKIE_NAME = 'ob_admin_token';

function getJwtSecret() {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured && !isPlaceholderSecret(configured) && configured.length >= 16) {
    return configured;
  }
  return EPHEMERAL_FALLBACK_SECRET;
}

export function hashPassword(password) {
  return bcrypt.hashSync(password, 12);
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;

  // Standard bcrypt hashes ($2a$, $2b$, $2y$)
  if (storedHash.startsWith('$2')) {
    try {
      return bcrypt.compareSync(password, storedHash);
    } catch {
      return false;
    }
  }

  // Backward compatibility for existing scrypt hashes
  if (storedHash.startsWith('scrypt:')) {
    const parts = storedHash.split(':');
    if (parts.length !== 3) return false;
    const [, salt, hashHex] = parts;
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(password, salt, 64);
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  }

  return false;
}

export function verifyPlainSecretConstantTime(input, expected) {
  const a = crypto.createHash('sha256').update(String(input)).digest();
  const b = crypto.createHash('sha256').update(String(expected)).digest();
  return crypto.timingSafeEqual(a, b);
}

export function signAdminToken(email) {
  return jwt.sign({ sub: email, role: 'admin' }, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: TOKEN_TTL_SECONDS,
  });
}

export function verifyAdminToken(token) {
  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    if (!decoded || typeof decoded !== 'object' || decoded.role !== 'admin' || !decoded.sub) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function buildAuthCookieOptions(req) {
  const isHttps =
    req?.secure ||
    req?.headers?.['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL === '1';

  return {
    httpOnly: true,
    secure: Boolean(isHttps),
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: Boolean(isHttps),
    path: '/',
    maxAge: TOKEN_TTL_SECONDS * 1000,
  };
}

export function setAuthCookie(res, req, token) {
  const opts = buildAuthCookieOptions(req);
  // Emit Partitioned attribute explicitly when running over HTTPS / cross-site Vercel or iframe contexts
  if (opts.secure && opts.sameSite === 'none') {
    res.cookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
      maxAge: opts.maxAge,
      partitioned: true,
    });
  } else {
    res.cookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: opts.maxAge,
    });
  }
}

export function clearAuthCookie(res, req) {
  const opts = buildAuthCookieOptions(req);
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: '/',
    partitioned: opts.secure ? true : undefined,
  });
}
