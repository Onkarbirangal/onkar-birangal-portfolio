import { createApiApp } from '../src/app.js';

// Cache initialized Express app promise across warm Vercel serverless invocations (never calls app.listen)
let cachedAppPromise = null;

async function getApp() {
  if (!cachedAppPromise) {
    cachedAppPromise = createApiApp().catch((err) => {
      cachedAppPromise = null;
      throw err;
    });
  }
  return cachedAppPromise;
}

export default async function handler(req, res) {
  const app = await getApp();
  return app(req, res);
}
