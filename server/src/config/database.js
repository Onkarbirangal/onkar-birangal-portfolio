import mongoose from 'mongoose';
import { isPlaceholderSecret, loadEnvironment } from './env.js';

export const DEFAULT_DB_NAME = 'onkar_portfolio';
export const DEFAULT_LOCAL_URI = `mongodb://127.0.0.1:27017/${DEFAULT_DB_NAME}`;

// Global connection cache prevents creating duplicate pools in Vercel serverless functions
const globalCache = globalThis.__onkarPortfolioMongo || {
  conn: null,
  promise: null,
  lastError: null,
  listenersAttached: false,
  dbName: DEFAULT_DB_NAME,
  connectionType: 'unconfigured',
};
globalThis.__onkarPortfolioMongo = globalCache;

export function parseAndValidateMongoUri(rawUri) {
  if (!rawUri || typeof rawUri !== 'string') {
    return { valid: false, isPlaceholder: true, type: 'unconfigured', dbName: DEFAULT_DB_NAME, error: 'MONGODB_URI is not set.' };
  }

  const trimmed = rawUri.trim();
  if (!trimmed || isPlaceholderSecret(trimmed) || trimmed.includes('USERNAME:PASSWORD') || trimmed.includes('@CLUSTER.mongodb.net')) {
    return {
      valid: false,
      isPlaceholder: true,
      type: 'placeholder',
      dbName: DEFAULT_DB_NAME,
      error: 'MONGODB_URI still contains placeholder values. Replace USERNAME, PASSWORD, and CLUSTER with your MongoDB Atlas credentials.',
    };
  }

  const isSrv = trimmed.startsWith('mongodb+srv://');
  const isStandard = trimmed.startsWith('mongodb://');
  if (!isSrv && !isStandard) {
    return {
      valid: false,
      isPlaceholder: false,
      type: 'invalid',
      dbName: DEFAULT_DB_NAME,
      error: 'MONGODB_URI must start with mongodb+srv:// (Atlas) or mongodb:// (local).',
    };
  }

  try {
    const parsed = new URL(trimmed);
    const pathDb = parsed.pathname.replace(/^\//, '').trim();
    const dbName = pathDb || DEFAULT_DB_NAME;
    const isAtlas = isSrv || parsed.hostname.endsWith('.mongodb.net');
    return {
      valid: true,
      isPlaceholder: false,
      type: isAtlas ? 'atlas' : 'local',
      dbName,
      error: null,
    };
  } catch {
    return {
      valid: false,
      isPlaceholder: false,
      type: 'invalid',
      dbName: DEFAULT_DB_NAME,
      error: 'MONGODB_URI could not be parsed as a valid MongoDB connection string.',
    };
  }
}

export function getConfiguredMongoDetails() {
  loadEnvironment();
  const raw = process.env.MONGODB_URI?.trim() || '';
  const parsed = parseAndValidateMongoUri(raw);
  if (parsed.valid) {
    return {
      uri: raw,
      explicit: true,
      ...parsed,
    };
  }

  // In non-production local development when MONGODB_URI is unset/placeholder, allow optional local MongoDB fallback
  const allowLocalFallback =
    process.env.NODE_ENV !== 'production' &&
    process.env.VERCEL !== '1' &&
    parsed.isPlaceholder;

  if (allowLocalFallback) {
    return {
      uri: DEFAULT_LOCAL_URI,
      explicit: false,
      valid: true,
      isPlaceholder: false,
      type: 'local',
      dbName: DEFAULT_DB_NAME,
      error: null,
    };
  }

  return {
    uri: null,
    explicit: Boolean(raw),
    ...parsed,
  };
}

export function isExplicitMongoConfigured() {
  return getConfiguredMongoDetails().explicit;
}

export function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

export function getDatabaseName() {
  if (isMongoConnected() && mongoose.connection.name) {
    return mongoose.connection.name;
  }
  return globalCache.dbName || DEFAULT_DB_NAME;
}

export function getLastMongoError() {
  return globalCache.lastError;
}

// Safe health payload — never exposes credentials, raw URIs, or internal hostnames
export function getDatabaseHealthSummary() {
  const connected = isMongoConnected();
  const details = getConfiguredMongoDetails();
  const summary = {
    status: connected ? 'connected' : 'disconnected',
    name: getDatabaseName(),
    available: connected,
    provider: connected ? globalCache.connectionType : details.type,
  };

  if (!connected) {
    summary.message =
      details.error ||
      'MongoDB is currently disconnected. Verify MONGODB_URI, Atlas database user credentials, and Network Access IP allowlist.';
  }

  return summary;
}

function attachConnectionListeners() {
  if (globalCache.listenersAttached) return;
  globalCache.listenersAttached = true;

  mongoose.connection.on('connected', () => {
    globalCache.lastError = null;
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[Database] Connected to MongoDB (${globalCache.connectionType}) database "${getDatabaseName()}"`);
    }
  });

  mongoose.connection.on('reconnected', () => {
    globalCache.lastError = null;
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[Database] Reconnected to MongoDB database "${getDatabaseName()}"`);
    }
  });

  mongoose.connection.on('disconnected', () => {
    if (process.env.NODE_ENV !== 'test') {
      console.warn(`[Database] Disconnected from MongoDB database "${getDatabaseName()}"`);
    }
  });

  mongoose.connection.on('error', (err) => {
    // Log error name/message only — never print connection strings or secrets
    const safeMessage = err instanceof Error ? err.message.replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, '[REDACTED_URI]') : 'Connection error';
    globalCache.lastError = safeMessage;
    if (process.env.NODE_ENV !== 'test') {
      console.error(`[Database] MongoDB runtime error: ${safeMessage}`);
    }
  });
}

export async function connectDatabase({ timeoutMs = 4000 } = {}) {
  if (isMongoConnected()) {
    globalCache.lastError = null;
    return mongoose.connection;
  }

  if (globalCache.promise) {
    try {
      globalCache.conn = await globalCache.promise;
      globalCache.lastError = null;
      return globalCache.conn;
    } catch (err) {
      globalCache.promise = null;
      throw err;
    }
  }

  const details = getConfiguredMongoDetails();
  if (!details.valid || !details.uri) {
    const errMsg = details.error || 'Invalid MongoDB configuration.';
    globalCache.lastError = errMsg;
    throw new Error(errMsg);
  }

  attachConnectionListeners();
  globalCache.dbName = details.dbName;
  globalCache.connectionType = details.type;

  globalCache.promise = mongoose
    .connect(details.uri, {
      dbName: details.dbName,
      serverSelectionTimeoutMS: timeoutMs,
      connectTimeoutMS: timeoutMs,
      socketTimeoutMS: 30000,
      maxPoolSize: 10,
      minPoolSize: 0,
      retryWrites: true,
      bufferCommands: false,
    })
    .then((m) => m.connection)
    .catch((err) => {
      globalCache.promise = null;
      const rawMsg = err instanceof Error ? err.message : String(err);
      const safeMsg = rawMsg.replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, '[REDACTED_URI]');
      globalCache.lastError = safeMsg;
      throw new Error(safeMsg);
    });

  globalCache.conn = await globalCache.promise;
  globalCache.lastError = null;
  return globalCache.conn;
}

export async function disconnectDatabase() {
  globalCache.promise = null;
  globalCache.conn = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
