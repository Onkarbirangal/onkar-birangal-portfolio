# Troubleshooting Guide

## 1. `/api/health/database` Returns HTTP `503` (`"status": "disconnected"`)
- **Cause A (Placeholder URI):** `MONGODB_URI` in `server/.env` or Vercel still contains `USERNAME:PASSWORD@CLUSTER.mongodb.net`.
  - **Fix:** Replace with your real MongoDB Atlas SRV string ending in `/onkar_portfolio?retryWrites=true&w=majority`.
- **Cause B (Atlas IP Allowlist):** Your current IP (or Vercel serverless egress) is not permitted in Atlas **Security → Network Access**.
  - **Fix:** Add your current IP in Atlas Network Access for local dev, and ensure Vercel connectivity is allowed for production.
- **Cause C (Special Characters in Password):** Characters like `@`, `:`, `/`, `#`, `?`, `%` in the Atlas password break URI parsing.
  - **Fix:** URL-encode the password (`node -e "console.log(encodeURIComponent('your-password'))"`) or generate an alphanumeric password in Atlas.
- **Cause D (Local MongoDB Stopped):** When using `mongodb://127.0.0.1:27017/onkar_portfolio` on Windows 11, start the service:
  ```powershell
  Start-Service MongoDB
  ```

## 2. Atlas SRV DNS Lookup Fails (`querySrv EREFUSED` / `ENOTFOUND`)
- **Cause:** Local ISP/corporate DNS or Windows DNS cache blocks SRV queries for `mongodb+srv://`.
- **Fix:**
  - Flush Windows DNS cache: `ipconfig /flushdns`
  - Switch DNS resolver to `1.1.1.1` (Cloudflare) or `8.8.8.8` (Google), or verify no firewall blocks outbound TCP port `27017`.

## 3. MongoDB Compass Connects, But Backend Does Not (or Vice Versa)
- Verify both use the exact same database name **`onkar_portfolio`** in the connection URI path (`...mongodb.net/onkar_portfolio`).
- Restart the Express backend after editing `server/.env` (`Ctrl + C` then `npm run dev`).
- Remember: MongoDB Compass is a GUI viewer only; it does not act as a proxy for the Express API.

## 4. Port 5000 or 5173 Already in Use (`EADDRINUSE`)
- **Fix (Windows 11 PowerShell):**
  ```powershell
  Get-NetTCPConnection -LocalPort 5000 | Select-Object OwningProcess
  Stop-Process -Id <PID> -Force
  ```

## 5. CORS Error Between Frontend and Backend on Vercel
- Confirm `CLIENT_URL` in `onkar-portfolio-api` matches your exact frontend origin with **no trailing slash** (e.g. `https://onkar-portfolio.vercel.app`).
- Confirm `VITE_API_URL` in `onkar-portfolio` ends with `/api` (e.g. `https://onkar-portfolio-api.vercel.app/api`).
- Redeploy both Vercel projects after updating environment variables.

## 6. Admin Login Cookie Not Persisting Across Vercel Domains
- Both frontend and backend MUST be served over **HTTPS** (`https://...vercel.app`).
- Backend automatically sets `HttpOnly; Secure; SameSite=None; Partitioned` cookies in production and also returns an in-memory Bearer token.
- Axios sends `withCredentials: true` and `X-Requested-With: XMLHttpRequest` on every request.

## 7. Media Uploads Return `503` on Vercel
- Vercel serverless filesystems are ephemeral and read-only.
- Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `onkar-portfolio-api` Vercel settings and redeploy.

## 8. Page Refresh Returns `404` on `/projects/...` or `/admin/login`
- Verify `client/vercel.json` is present in the `client` root directory and redeploy the frontend Vercel project.

## 9. PowerShell Execution Policy Blocks `npm`
- Run once in PowerShell:
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
  ```
