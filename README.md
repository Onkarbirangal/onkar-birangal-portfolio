# Onkar Ravindra Birangal — Full-Stack MERN Portfolio

Production-ready full-stack JavaScript portfolio built with **React + Vite + Tailwind CSS + Bootstrap 5 + Framer Motion + Axios** (`client/`) and **Node.js + Express.js + MongoDB Atlas / Mongoose + JWT + bcryptjs + Cloudinary** (`server/`).

Designed for **MongoDB Atlas** as the primary cloud database, **MongoDB Compass** for visual inspection, **one-command local development in VS Code (Windows 11 PowerShell)**, and **two-project Vercel production deployment**.

---

## Project Structure

```text
my-portfolio/
├── client/          # React + Vite frontend (localhost:5173 | Vercel: onkar-portfolio)
├── server/          # Express + MongoDB Atlas API (localhost:5000 | Vercel: onkar-portfolio-api)
│   ├── src/
│   │   ├── config/  # database.js (Atlas serverless pool + validation), env.js
│   │   ├── models/  # mongooseSchemas.js (all 16 core collections + indexes)
│   │   ├── scripts/ # idempotent seed.js, masked createAdmin.js
│   │   ├── tests/   # full API + schema integration test suite
│   │   └── ...      # controllers, routes, middleware, services, validators, utils
│   └── api/index.js # Vercel serverless handler (no app.listen)
├── docs/            # Atlas, Compass, Schema, Backup, Local Setup, Vercel & Troubleshooting
├── .vscode/         # Recommended extensions, tasks, and Node debugger launch configs
├── package.json     # Root concurrently orchestrator (npm run dev)
└── .env.example     # Reference environment variables (zero real secrets)
```

---

## Quick Start in VS Code (Windows 11 PowerShell)

1. Open the folder in VS Code: **File → Open Folder → `my-portfolio`**
2. Install all dependencies:
   ```powershell
   npm install
   npm run install:all
   ```
3. Copy environment templates and set your MongoDB Atlas `MONGODB_URI` in `server/.env`:
   ```powershell
   Copy-Item server/.env.example server/.env
   Copy-Item client/.env.example client/.env
   ```
4. Seed all 16 collections safely (idempotent — preserves existing admin edits) and create your admin login:
   ```powershell
   npm run seed
   npm run create-admin
   ```
5. Start both frontend and backend with **one command**:
   ```powershell
   npm run dev
   ```

| Service | URL |
| --- | --- |
| **Frontend (React + Vite)** | `http://localhost:5173` |
| **Backend (Express API)** | `http://localhost:5000` |
| **API Health Endpoint** | `http://localhost:5000/api/health` |
| **Database Health Endpoint** | `http://localhost:5000/api/health/database` |
| **Admin Portal** | `http://localhost:5173/admin/login` |
| **Primary Database** | MongoDB Atlas (`onkar_portfolio`, inspectable in MongoDB Compass) |

Press `Ctrl + C` once in the terminal to stop both servers cleanly.

---

## Available Root Commands

| Command | Description |
| --- | --- |
| `npm run install:all` | Installs dependencies inside both `client/` and `server/` |
| `npm run dev` | Runs frontend (`5173`) and backend (`5000`) together via `concurrently` |
| `npm run client` | Runs only the React + Vite frontend |
| `npm run server` | Runs only the Express + MongoDB backend on port `5000` |
| `npm run build` | Builds the production React bundle to `client/dist` |
| `npm run test` | Runs all automated unit and API integration tests (`node --test`) |
| `npm run lint` | Validates JS/JSX syntax, relative imports, and zero TypeScript files |
| `npm run seed` | Non-destructive idempotent seed for all 16 `onkar_portfolio` collections |
| `npm run create-admin` | Secure masked CLI to create/update the bcryptjs administrator account |

---

## Documentation

- [Documentation Index](./docs/README.md)
- [Local VS Code Setup](./docs/LOCAL_SETUP.md)
- [MongoDB Atlas Setup Guide](./docs/MONGODB_ATLAS_SETUP.md)
- [MongoDB Compass Visual Guide](./docs/MONGODB_COMPASS_GUIDE.md)
- [Database Schema Specification (16 Collections)](./docs/DATABASE_SCHEMA.md)
- [Database Backup & Recovery Guide](./docs/DATABASE_BACKUP.md)
- [REST API Documentation](./docs/API_DOCUMENTATION.md)
- [Admin Dashboard Guide](./docs/ADMIN_GUIDE.md)
- [Two-Project Vercel Deployment Guide](./docs/VERCEL_DEPLOYMENT.md)
- [Troubleshooting Guide](./docs/TROUBLESHOOTING.md)
