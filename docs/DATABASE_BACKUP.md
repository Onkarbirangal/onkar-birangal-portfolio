# Database Backup & Recovery Guide (`onkar_portfolio`)

Protect your portfolio data with regular, verified backups. Never run destructive restores (`--drop`) automatically or without verifying the backup archive first.

---

## 1. Option A — MongoDB Atlas Automated Cloud Backups (Dedicated M10+)

1. Open **MongoDB Atlas → Backup**.
2. Enable **Cloud Backup** with daily snapshots and a 7-day or 30-day retention schedule.
3. For point-in-time recovery, restore a snapshot to a **staging cluster first** and verify collections before promoting to production.

---

## 2. Option B — Manual Binary Backup via `mongodump` (Works on Free M0)

Install **MongoDB Database Tools** on Windows 11 ([mongodb.com/try/download/database-tools](https://www.mongodb.com/try/download/database-tools)).

Run in PowerShell (store backups **outside** the Git repository, e.g. `C:\Backups\onkar-portfolio\`):

```powershell
$date = Get-Date -Format "yyyy-MM-dd_HHmm"
$backupDir = "C:\Backups\onkar-portfolio\$date"
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

# Read MONGODB_URI securely from your local environment (never paste secrets in shell history/Git)
mongodump --uri="$env:MONGODB_URI" --db="onkar_portfolio" --out="$backupDir" --gzip
```

### Verify Backup Integrity Before Relying On It

```powershell
Get-ChildItem "$backupDir\onkar_portfolio" | Select-Object Name, Length
```

Confirm `.bson.gz` and `.metadata.json.gz` files exist for your populated collections (`profiles`, `projects`, `skills`, `skillcategories`, `education`, `training`, `experience`, `achievements`, `resumes`, `sitesettings`, `contactmessages`, etc.).

---

## 3. Option C — Human-Readable JSON Export (`mongoexport` / Admin Portal)

### Via Admin Dashboard (Recommended for Content Backups)
1. Log in to `/admin` → open **Settings / Backup**.
2. Click **Export Portfolio Backup** (`GET /api/admin/export`).
3. The server exports a clean JSON snapshot **automatically excluding `passwordHash`** for security.

### Via `mongoexport` (Single Collection)

```powershell
mongoexport --uri="$env:MONGODB_URI" --db="onkar_portfolio" --collection="projects" --out="C:\Backups\onkar-portfolio\projects.json" --jsonArray --pretty
```

> **Security Warning:** Do **not** store exports of the `admins` collection in cloud drives, email, or Git repositories. Treat all backup folders as confidential and keep them outside `my-portfolio/`.

---

## 4. Safe Restore Procedure (`mongorestore`)

Always test a restore into a **temporary database** (`onkar_portfolio_restore_test`) before touching production:

```powershell
# 1. Dry-run restore into an isolated test database
mongorestore --uri="$env:MONGODB_URI" --gzip --nsFrom="onkar_portfolio.*" --nsTo="onkar_portfolio_restore_test.*" "C:\Backups\onkar-portfolio\2026-01-15_1200"

# 2. Inspect `onkar_portfolio_restore_test` in MongoDB Compass to verify documents & counts

# 3. Only after verification, restore specific collections (avoid --drop unless intentionally replacing everything)
mongorestore --uri="$env:MONGODB_URI" --gzip --db="onkar_portfolio" --collection="projects" "C:\Backups\onkar-portfolio\2026-01-15_1200\onkar_portfolio\projects.bson.gz"
```

---

## 5. Recommended Backup Schedule

- **Before every major schema or content migration:** Run `mongodump` + Admin JSON export.
- **Weekly:** Download a fresh Admin JSON backup or run `mongodump` to encrypted local storage.
- **After rotating secrets or passwords:** Never back up `.env` files into Git; store secrets in a password manager and Vercel Environment Variables.
