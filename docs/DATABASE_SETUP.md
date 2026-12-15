# MongoDB Compass & MongoDB Atlas Setup Guide

This portfolio uses **Mongoose** with 16 structured collections inside the `onkar_portfolio` database.

---

## Part 1: Local MongoDB & MongoDB Compass (Windows 11)

### 1. Install MongoDB Community Server
1. Download **MongoDB Community Server** (MSI installer) from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community).
2. Run the installer with **Complete** setup and keep **"Install MongoDB as a Service"** checked.
3. Keep **"Install MongoDB Compass"** checked during installation.

### 2. Verify or Start the MongoDB Windows Service
Open PowerShell as Administrator (if needed) and run:

```powershell
Get-Service MongoDB
# If status is Stopped:
Start-Service MongoDB
```

> MongoDB runs in the background as a Windows service. **MongoDB Compass does not need to stay open** for your portfolio to work.

### 3. Open MongoDB Compass and Connect
1. Launch **MongoDB Compass**.
2. Click **Add new connection**.
3. Enter the connection URI:
   ```text
   mongodb://127.0.0.1:27017
   ```
4. Click **Connect**.

### 4. Seed & Inspect the `onkar_portfolio` Database
In VS Code PowerShell at the project root:

```powershell
npm run seed
```

Now click **Refresh** in MongoDB Compass and expand the **`onkar_portfolio`** database. You will see all 16 collections:

| Collection | Purpose |
| --- | --- |
| `profiles` | Hero bio, contact links, availability, avatar |
| `projects` | 12 portfolio projects (views, featured, published, tech stack) |
| `skills` | 28 technical skills grouped by category |
| `educations` | Academic degrees & grades |
| `trainings` | Professional training programs |
| `experiences` | Learning & project engineering milestones |
| `achievements` | Engineering & academic highlights |
| `resumes` | Resume PDF URL, version, and live download count |
| `contactmessages` | Submissions from the public Contact Form |
| `medias` | Uploaded images and resume assets |
| `sitesettings` | SEO metadata, theme defaults, ONKAR AI settings |
| `analytics` | Page visits, project views, resume downloads |
| `activitylogs` | Admin audit log |
| `aiusagelogs` | ONKAR AI request history |
| `admins` | Administrator email & bcrypt password hash |
| `portfoliostates` | Atomic backup snapshot |

### 5. Verify Live Records
1. Start the app with `npm run dev`.
2. Check `http://localhost:5000/api/health` and confirm `"database": { "mode": "mongodb", "connected": true }`.
3. Submit a message via the Contact Form on `http://localhost:5173/#contact`.
4. Refresh `contactmessages` in MongoDB Compass to see the new document immediately.

---

## Part 2: Production MongoDB Atlas Setup (for Vercel)

1. Sign in to [cloud.mongodb.com](https://cloud.mongodb.com/) and create a free **M0 Cluster**.
2. Under **Security → Database Access**, create a database user with **Read and write to any database** privileges and copy the password.
3. Under **Security → Network Access**, click **Add IP Address** and add `0.0.0.0/0` (required for Vercel serverless dynamic IPs).
4. Click **Connect → Drivers → Node.js** and copy the SRV connection string, adding `/onkar_portfolio` before `?`:
   ```text
   mongodb+srv://<USERNAME>:<PASSWORD>@<CLUSTER>.mongodb.net/onkar_portfolio?retryWrites=true&w=majority
   ```
5. Paste this string ONLY into Vercel's backend environment variable `MONGODB_URI` (never commit it to GitHub or place it in `client/`).
6. To seed your Atlas database from VS Code PowerShell once:
   ```powershell
   $env:MONGODB_URI="mongodb+srv://<USERNAME>:<PASSWORD>@<CLUSTER>.mongodb.net/onkar_portfolio?retryWrites=true&w=majority"
   npm run seed
   Remove-Item Env:MONGODB_URI
   ```
