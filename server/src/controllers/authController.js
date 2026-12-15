import { isPlaceholderSecret } from '../config/env.js';
import {
  clearAuthCookie,
  hashPassword,
  setAuthCookie,
  signAdminToken,
  verifyPassword,
  verifyPlainSecretConstantTime,
} from '../services/authService.js';
import { portfolioStore } from '../services/store.js';
import { sanitizePlainText, validatePasswordStrength } from '../validators/validation.js';

export function hasConfiguredEnvPassword() {
  const val = process.env.ADMIN_PASSWORD?.trim();
  return Boolean(val && !isPlaceholderSecret(val));
}

export function hasConfiguredSetupSecret() {
  const val = process.env.ADMIN_SETUP_SECRET?.trim();
  return Boolean(val && !isPlaceholderSecret(val));
}

export function isAdminSetupRequired() {
  if (hasConfiguredEnvPassword()) return false;
  const admin = portfolioStore.getState().admin;
  return !admin.passwordHash;
}

export function getAuthStatus(_req, res) {
  const admin = portfolioStore.getState().admin;
  res.json({
    setupRequired: isAdminSetupRequired(),
    setupSecretRequired: hasConfiguredSetupSecret(),
    adminEmail: process.env.ADMIN_EMAIL?.trim() || admin.email,
    usingEnvOverride: hasConfiguredEnvPassword(),
  });
}

export async function setupAdmin(req, res) {
  if (!isAdminSetupRequired()) {
    res.status(403).json({ error: 'Administrator account is already configured.' });
    return;
  }

  const body = req.body || {};

  const isProdOrServerless = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
  if (isProdOrServerless && !hasConfiguredSetupSecret()) {
    res.status(403).json({
      error:
        'Web-based admin setup is disabled in production without ADMIN_SETUP_SECRET. Configure ADMIN_SETUP_SECRET or run npm run create-admin.',
    });
    return;
  }

  // If ADMIN_SETUP_SECRET is configured in server/.env, require constant-time match
  if (hasConfiguredSetupSecret()) {
    const providedSecret = typeof body.setupSecret === 'string' ? body.setupSecret.trim() : '';
    if (!providedSecret || !verifyPlainSecretConstantTime(providedSecret, process.env.ADMIN_SETUP_SECRET.trim())) {
      res.status(403).json({ error: 'Invalid admin setup secret.' });
      return;
    }
  }

  const email =
    sanitizePlainText(body.email, 160).toLowerCase() ||
    process.env.ADMIN_EMAIL?.trim().toLowerCase() ||
    portfolioStore.getState().admin.email;
  const password = typeof body.password === 'string' ? body.password : '';

  const check = validatePasswordStrength(password);
  if (!check.valid) {
    res.status(400).json({ error: check.error });
    return;
  }

  const s = portfolioStore.getState();
  s.admin.email = email;
  s.admin.passwordHash = hashPassword(password);
  s.admin.updatedAt = new Date().toISOString();
  portfolioStore.logActivity('Configured', 'Admin Security', `Admin account claimed for ${email}`);
  await portfolioStore.save();

  const token = signAdminToken(email);
  setAuthCookie(res, req, token);
  res.status(201).json({
    token,
    admin: { email, role: 'admin' },
  });
}

export function loginAdmin(req, res) {
  if (isAdminSetupRequired()) {
    res.status(409).json({
      error: 'Admin password has not been set up yet. Complete first-run setup first.',
      setupRequired: true,
    });
    return;
  }

  const body = req.body || {};
  const email = sanitizePlainText(body.email, 160).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  const admin = portfolioStore.getState().admin;
  const expectedEmail = (process.env.ADMIN_EMAIL?.trim() || admin.email).toLowerCase();

  if (!email || !password || email !== expectedEmail) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  let valid = false;
  if (hasConfiguredEnvPassword()) {
    valid = verifyPlainSecretConstantTime(password, process.env.ADMIN_PASSWORD.trim());
  } else if (admin.passwordHash) {
    valid = verifyPassword(password, admin.passwordHash);
  }

  if (!valid) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signAdminToken(expectedEmail);
  setAuthCookie(res, req, token);
  res.json({
    token,
    admin: { email: expectedEmail, role: 'admin' },
  });
}

export function logoutAdmin(req, res) {
  clearAuthCookie(res, req);
  res.json({ success: true, message: 'Signed out cleanly.' });
}

export function getMe(req, res) {
  res.json({
    authenticated: true,
    admin: { email: req.adminEmail, role: 'admin' },
  });
}

export async function changePassword(req, res) {
  if (hasConfiguredEnvPassword()) {
    res.status(400).json({
      error: 'Password is managed via the ADMIN_PASSWORD environment variable.',
    });
    return;
  }

  const body = req.body || {};
  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

  const s = portfolioStore.getState();
  if (!s.admin.passwordHash || !verifyPassword(currentPassword, s.admin.passwordHash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }

  const check = validatePasswordStrength(newPassword);
  if (!check.valid) {
    res.status(400).json({ error: check.error });
    return;
  }

  s.admin.passwordHash = hashPassword(newPassword);
  s.admin.updatedAt = new Date().toISOString();
  portfolioStore.logActivity('Updated', 'Admin Security', 'Administrator password changed');
  await portfolioStore.save();

  res.json({ success: true, message: 'Password updated successfully.' });
}
