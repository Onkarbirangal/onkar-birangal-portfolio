import { createApiApp } from "../src/app.js";

let cachedAppPromise = null;

async function getApp() {
  if (!cachedAppPromise) {
    cachedAppPromise = createApiApp().catch((error) => {
      cachedAppPromise = null;
      throw error;
    });
  }

  return cachedAppPromise;
}

export default async function handler(req, res) {
  const app = await getApp();
  return app(req, res);
}
