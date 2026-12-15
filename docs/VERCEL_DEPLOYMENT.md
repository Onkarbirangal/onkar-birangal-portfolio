# Vercel Production Deployment Guide (Two-Project Architecture)

This repository is structured for **two separate Vercel projects** from one GitHub repository:

1. **Backend API Project:** `onkar-portfolio-api` (Root Directory: `server`)
2. **Frontend Web Project:** `onkar-portfolio` (Root Directory: `client`)

---

## STEP 1: Push the Project to GitHub

Verify no `.env` or secret files are tracked (`git status`), then push to GitHub:

```powershell
git status
git add .
git commit -m "Upgrade MERN portfolio with MongoDB Atlas production integration"
git branch -M main
git remote add origin https://github.com/Onkarbirangal/my-portfolio.git
git push -u origin main
```

---

## STEP 2: Configure MongoDB Atlas (`onkar_portfolio`)

Follow [MongoDB Atlas Setup](./MONGODB_ATLAS_SETUP.md):

1. Create a cluster on [cloud.mongodb.com](https://cloud.mongodb.com/).
2. Create a least-privilege database user with **`readWrite` on `onkar_portfolio`** only.
3. Configure **Network Access**:
   - Allowlist your local workstation IP for VS Code / Compass.
   - For Vercel serverless functions without static egress IPs, add `0.0.0.0/0` paired with a strong unique password and Atlas auth alerts (or use Vercel Secure Compute static IPs if available).
4. Copy your SRV connection URI with `/onkar_portfolio`:
   ```text
   mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/onkar_portfolio?retryWrites=true&w=majority
   ```
5. Seed collections & create your admin account locally against Atlas before going live:
   ```powershell
   npm run seed
   npm run create-admin
   ```

---

## STEP 3: Deploy the Backend to Vercel (`onkar-portfolio-api`)

1. Open [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Set **Project Name** to `onkar-portfolio-api`.
3. Click **Edit** next to **Root Directory** and select **`server`**.
4. Framework Preset: **Other** (Vercel detects `server/api/index.js` + `server/vercel.json`, backed by serverless connection pooling in `server/src/config/database.js`).
5. Click **Deploy**.

---

## STEP 4: Set Backend Environment Variables

In Vercel → `onkar-portfolio-api` → **Settings → Environment Variables**, add:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Your MongoDB Atlas SRV URI (`.../onkar_portfolio?retryWrites=true&w=majority`) |
| `JWT_SECRET` | 32+ character random secret (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| `CLIENT_URL` | `https://onkar-portfolio.vercel.app` (exact frontend origin, no trailing slash) |
| `ADMIN_EMAIL` | `onkarbirangal564@gmail.com` |
| `ADMIN_SETUP_SECRET` | Strong random secret protecting one-time setup |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name (required for permanent uploads) |
| `CLOUDINARY_API_KEY` | Your Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API secret |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | Optional email alerts |
| `GEMINI_API_KEY` | Optional ONKAR AI Gemini API key |

---

## STEP 5: Verify Backend & Database Health Endpoints

Redeploy `onkar-portfolio-api` and open both endpoints:

1. **API Health:**
   ```text
   https://YOUR-BACKEND-DOMAIN.vercel.app/api/health
   ```
2. **Database Health:**
   ```text
   https://YOUR-BACKEND-DOMAIN.vercel.app/api/health/database
   ```

Confirm HTTP `200` on `/api/health/database`:
```json
{
  "success": true,
  "api": "ok",
  "environment": "production",
  "database": {
    "status": "connected",
    "name": "onkar_portfolio",
    "available": true,
    "provider": "atlas"
  }
}
```

---

## STEP 6: Deploy the Frontend to Vercel (`onkar-portfolio`)

1. Open [vercel.com/new](https://vercel.com/new) and import the **same** GitHub repository again.
2. Set **Project Name** to `onkar-portfolio`.
3. Set **Root Directory** to **`client`**.
4. Framework Preset: **Vite** | Build Command: `npm run build` | Output Directory: `dist`.

In Vercel → `onkar-portfolio` → **Settings → Environment Variables**, add:

```env
VITE_API_URL=https://YOUR-BACKEND-DOMAIN.vercel.app/api
VITE_GITHUB_USERNAME=Onkarbirangal
```

> Never place `MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_API_SECRET`, or `GEMINI_API_KEY` in any `VITE_*` variable.

---

## STEP 7: Sync CORS & Redeploy Both Projects

1. Copy your live frontend URL (e.g. `https://onkar-portfolio.vercel.app`) into `CLIENT_URL` on `onkar-portfolio-api`.
2. Redeploy both `onkar-portfolio-api` and `onkar-portfolio`.

---

## STEP 8: Production Verification Checklist

- [ ] `GET /api/health/database` returns HTTP `200` with `"status": "connected"` and `"name": "onkar_portfolio"`.
- [ ] Homepage loads Hero, Projects, Skills, Education, and GitHub stats from MongoDB Atlas.
- [ ] Direct refresh on `/projects/edusphere-lms-pro` and `/admin/login` returns HTTP `200` (via `client/vercel.json`).
- [ ] Submitting the Contact Form persists a document in Atlas `contactmessages` (visible in MongoDB Compass and Admin Dashboard).
- [ ] Admin login, Project/Skill/Profile updates, and Cloudinary uploads persist across reloads.
- [ ] Admin logout clears the HTTP-only cookie and revokes access to `/api/admin/*`.
