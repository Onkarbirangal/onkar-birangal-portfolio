# MongoDB Atlas Production Setup Guide (`onkar_portfolio`)

This guide walks through setting up **MongoDB Atlas** as the primary cloud database for Onkar Ravindra Birangal's full-stack MERN portfolio (`server/src/config/database.js`).

---

## 1. Create a MongoDB Atlas Account & Cluster

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com/) and sign in or create a free account.
2. Create a new project named **`onkar-portfolio`**.
3. Click **Create Deployment** (or **Build a Cluster**):
   - **Tier:** `M0` Free (suitable for personal portfolio traffic) or `M10+` Dedicated (for higher traffic and automated continuous cloud backups).
   - **Cloud Provider & Region:** Select **AWS** and the region closest to your Vercel serverless deployment (e.g., `ap-south-1` Mumbai or `us-east-1` N. Virginia).
   - **Cluster Name:** `onkar-portfolio-cluster` (or `Cluster0`).
4. Wait 1–3 minutes until the cluster status is **Active**.

---

## 2. Create a Least-Privilege Database User

Do **not** grant `Atlas Admin` or `readWriteAnyDatabase` permissions to the application runtime user.

1. In Atlas left sidebar, open **Security → Database Access**.
2. Click **Add New Database User**.
3. Choose **Authentication Method:** `Password`.
4. Set a dedicated username (e.g. `onkar_portfolio_app`) and click **Autogenerate Secure Password** (avoid unencoded special characters like `@`, `:`, `/`, `?`, `#`, `%` — or URL-encode them with `encodeURIComponent`).
5. Under **Database User Privileges**, select **Grant Specific Privileges**:
   - **Role:** `readWrite`
   - **Database:** `onkar_portfolio`
   - **Collection:** *(leave blank to apply to all collections in `onkar_portfolio`)*
6. Click **Add User**.

---

## 3. Configure Network Access (IP Allowlist)

1. Open **Security → Network Access** → **Add IP Address**.
2. **For Local VS Code Development (Windows 11):**
   - Click **Add Current IP Address** (recommended — restricts access strictly to your workstation IP).
   - Add a clear comment such as `Local Windows 11 Workstation`.
3. **For Vercel Serverless Production:**
   - Standard Vercel Hobby/Pro serverless functions use dynamic outbound IPs.
   - If you use **Vercel Enterprise / Secure Compute (Static IPs)** or a fixed NAT gateway, allowlist only those specific CIDR blocks.
   - If you are on Vercel Hobby/Pro without static egress IPs, add `0.0.0.0/0` **only** alongside:
     - a strong, unique 24+ character password for your least-privilege `readWrite` (`onkar_portfolio`) user,
     - periodic password rotation, and
     - Atlas Alerting enabled for failed authentication attempts.
   - Remove temporary `0.0.0.0/0` entries if you later migrate to static IPs or restrict access to a VPN/bastion.

---

## 4. Copy Your SRV Connection String

1. In Atlas, click **Connect** on your cluster → **Drivers** (`Node.js` / Mongoose).
2. Copy the SRV URI and explicitly append `/onkar_portfolio` before the query string:

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/onkar_portfolio?retryWrites=true&w=majority
```

> **Security Rule:** Never commit `server/.env` or paste your real `MONGODB_URI` into frontend code (`client/`), `README.md`, or Git commits.

---

## 5. Configure `server/.env` Locally (Windows 11 PowerShell)

```powershell
Copy-Item server/.env.example server/.env
```

Edit `server/.env`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://onkar_portfolio_app:<URL_ENCODED_PASSWORD>@<YOUR_CLUSTER>.mongodb.net/onkar_portfolio?retryWrites=true&w=majority
JWT_SECRET=<64-char random hex secret>
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=onkarbirangal564@gmail.com
ADMIN_SETUP_SECRET=<strong random setup secret>
```

Generate strong secrets in PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 6. Seed Database & Create Admin Account

Run the idempotent non-destructive seed script (creates all 16 collections and indexes without overwriting existing admin edits and without creating an insecure default admin):

```powershell
npm run seed
```

Create your secure bcryptjs-hashed admin account (password input is masked and never logged):

```powershell
npm run create-admin
```

---

## 7. Verify Connection via Database Health Endpoint

Start the full stack:

```powershell
npm run dev
```

Check database health:

```powershell
Invoke-RestMethod http://localhost:5000/api/health/database
```

Expected HTTP `200` response when Atlas is connected:

```json
{
  "success": true,
  "api": "ok",
  "environment": "development",
  "database": {
    "status": "connected",
    "name": "onkar_portfolio",
    "available": true,
    "provider": "atlas"
  },
  "timestamp": "2026-..."
}
```

When disconnected, `/api/health/database` returns HTTP `503` with `"status": "disconnected"` and never exposes credentials, raw URIs, or cluster hostnames.

---

## 8. Serverless Connection Pooling (`server/src/config/database.js`)

`server/src/config/database.js` caches the active Mongoose connection on `globalThis.__onkarPortfolioMongo` with `maxPoolSize: 10`, `minPoolSize: 0`, `retryWrites: true`, and `bufferCommands: false` so Vercel Serverless Functions reuse connections across warm invocations instead of exhausting Atlas `M0` connection limits.
