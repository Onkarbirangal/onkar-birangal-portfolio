# Local Development Setup (Windows 11 + VS Code + PowerShell)

Follow these steps to run the complete Onkar Birangal MERN Portfolio locally with a single command.

## Prerequisites

- **Node.js** v20+ (`node -v`) and **npm** v10+ (`npm -v`)
- **Visual Studio Code**
- **MongoDB Community Server** + **MongoDB Compass** (see [DATABASE_SETUP.md](./DATABASE_SETUP.md))

## 1. Open in VS Code

1. Open Visual Studio Code.
2. Select **File → Open Folder → `my-portfolio`**.
3. When prompted, click **Install All** to install the recommended extensions from `.vscode/extensions.json`.

## 2. Install Dependencies (PowerShell)

Open the integrated PowerShell terminal (`Ctrl + \``) at the root folder and run:

```powershell
npm install
npm run install:all
```

## 3. Configure Environment Variables

Copy the example environment files for both backend and frontend:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Edit `server/.env` and set strong random values for `JWT_SECRET` and `ADMIN_SETUP_SECRET`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/onkar_portfolio
JWT_SECRET=replace_with_long_random_secret
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=onkarbirangal564@gmail.com
ADMIN_SETUP_SECRET=replace_with_secure_setup_secret
```

Edit `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GITHUB_USERNAME=Onkarbirangal
```

## 4. Seed MongoDB & Create Admin Account

Make sure the MongoDB Windows Service is running, then run:

```powershell
npm run seed
npm run create-admin
```

## 5. Run Everything with One Command

```powershell
npm run dev
```

This single command starts both servers via `concurrently`:

- **Frontend (React + Vite):** `http://localhost:5173`
- **Backend (Express + MongoDB):** `http://localhost:5000`
- **Health Check API:** `http://localhost:5000/api/health`

Press `Ctrl + C` once in PowerShell to stop both the frontend and backend cleanly.

## VS Code Tasks & Debugger

- Press `Ctrl + Shift + P` → **Tasks: Run Task** to run *Install All Dependencies*, *Start Complete Application*, *Build Frontend*, *Run Automated Tests*, or *Seed MongoDB Compass Database*.
- Press `F5` (or open **Run and Debug**) to debug `server/src/server.js` directly with breakpoints.
