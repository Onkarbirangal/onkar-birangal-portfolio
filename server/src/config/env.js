import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __configDir = path.dirname(fileURLToPath(import.meta.url));
const SERVER_ROOT = path.resolve(__configDir, '../..');
const WORKSPACE_ROOT = path.resolve(SERVER_ROOT, '..');

let envLoaded = false;

export function loadEnvironment() {
  if (envLoaded) return;
  const serverEnvPath = path.join(SERVER_ROOT, '.env');
  const rootEnvPath = path.join(WORKSPACE_ROOT, '.env');

  if (fs.existsSync(serverEnvPath)) {
    dotenv.config({ path: serverEnvPath, override: false });
  }
  if (fs.existsSync(rootEnvPath)) {
    dotenv.config({ path: rootEnvPath, override: false });
  }
  envLoaded = true;
}

export function isPlaceholderSecret(value) {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return (
    trimmed.startsWith('replace_with_') ||
    trimmed.startsWith('YOUR_') ||
    trimmed.includes('USERNAME:PASSWORD') ||
    trimmed.includes('@CLUSTER.mongodb.net') ||
    trimmed === 'MY_APP_URL' ||
    trimmed === 'MY_GEMINI_API_KEY'
  );
}

export function resolveBackendPort() {
  if (process.env.API_PORT && Number(process.env.API_PORT) > 0) {
    return Number(process.env.API_PORT);
  }
  const envPort = Number(process.env.PORT);
  if (envPort && envPort !== 3000 && envPort !== 8080) {
    return envPort;
  }
  return 5000;
}

export function validateEnvironment() {
  loadEnvironment();

  const nodeEnv = process.env.NODE_ENV || 'development';
  const isProd = nodeEnv === 'production';
  const isVercel = process.env.VERCEL === '1';
  const port = resolveBackendPort();
  const warnings = [];
  const errors = [];

  const mongoUri = process.env.MONGODB_URI?.trim() || '';
  if (!mongoUri || isPlaceholderSecret(mongoUri)) {
    if (isProd || isVercel) {
      errors.push('MONGODB_URI is required in production (MongoDB Atlas connection string for onkar_portfolio).');
    } else {
      warnings.push('MONGODB_URI not configured with Atlas URI — trying optional local MongoDB (127.0.0.1:27017/onkar_portfolio).');
    }
  } else if (!mongoUri.startsWith('mongodb+srv://') && !mongoUri.startsWith('mongodb://')) {
    errors.push('MONGODB_URI must start with mongodb+srv:// (MongoDB Atlas) or mongodb:// (local MongoDB).');
  }

  const jwtSecret = process.env.JWT_SECRET?.trim() || '';
  if (isPlaceholderSecret(jwtSecret) || jwtSecret.length < 16) {
    if (isProd || isVercel) {
      errors.push('JWT_SECRET must be a strong 32+ character random secret in production.');
    }
  }

  const cloudinaryConfigured = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim() &&
      !isPlaceholderSecret(process.env.CLOUDINARY_CLOUD_NAME)
  );

  if ((isProd || isVercel) && !cloudinaryConfigured) {
    warnings.push('Cloudinary credentials are not configured — permanent media uploads are disabled on serverless.');
  }

  if (warnings.length > 0 && process.env.NODE_ENV !== 'test') {
    for (const msg of warnings) {
      console.warn(`[Env] ${msg}`);
    }
  }
  if (errors.length > 0 && process.env.NODE_ENV !== 'test') {
    for (const msg of errors) {
      console.error(`[Env] ${msg}`);
    }
  }
  if (errors.length > 0) {
    throw new Error(`Environment validation failed: ${errors.join(" ")}`);
  }

  return {
    nodeEnv,
    isProd,
    isVercel,
    port,
    cloudinaryConfigured,
    valid: errors.length === 0,
    warnings,
    errors,
  };
 
}
