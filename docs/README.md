# Documentation Index — Onkar Ravindra Birangal Portfolio

Complete technical documentation for local Windows 11 VS Code development, MongoDB Atlas + Compass management, REST API contracts, Admin Dashboard operations, and two-project Vercel deployment.

| Guide | Purpose |
| --- | --- |
| [Local Setup (VS Code + Windows 11)](./LOCAL_SETUP.md) | One-command startup (`npm run dev`), PowerShell steps, ports `5173` & `5000` |
| [MongoDB Atlas Setup](./MONGODB_ATLAS_SETUP.md) | Cluster creation, least-privilege `onkar_portfolio` user, Network Access, SRV URI |
| [MongoDB Compass Guide](./MONGODB_COMPASS_GUIDE.md) | Step-by-step Compass GUI connection to Atlas and inspecting all 16 collections |
| [Database Setup Overview](./DATABASE_SETUP.md) | Combined Atlas + local Compass fallback reference |
| [Database Schema Specification](./DATABASE_SCHEMA.md) | Field definitions, validation rules, and indexes across all 16 core collections |
| [Database Backup & Recovery](./DATABASE_BACKUP.md) | Atlas snapshots, `mongodump`, `mongoexport`, safe `mongorestore` |
| [REST API Documentation](./API_DOCUMENTATION.md) | Public, Auth, and Protected Admin REST endpoints, payloads, and status codes |
| [Admin Dashboard Guide](./ADMIN_GUIDE.md) | Secure setup, all 13 `/admin/*` routes, CRUD, Resume/Media, and security controls |
| [Vercel Production Deployment](./VERCEL_DEPLOYMENT.md) | Two-project setup (`client/` + `server/`), env vars, CORS, cookies, Cloudinary |
| [Troubleshooting Guide](./TROUBLESHOOTING.md) | Fixing Atlas DNS/IP issues, `/api/health/database` 503, CORS, ports, and PowerShell |
