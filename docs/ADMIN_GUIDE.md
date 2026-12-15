# Admin Dashboard Operations & Security Guide

The portfolio includes a full-stack Admin CMS connected directly to MongoDB Atlas (`onkar_portfolio`). There is **no public registration** and **no hardcoded default password**.

---

## 1. Initial Admin Account Setup

Choose either method:

### Option A — Secure Masked CLI (Recommended)
```powershell
npm run create-admin
```
Prompts for your administrator email and a hidden password (min 8 chars + confirmation), hashes it with `bcryptjs` (12 salt rounds), and saves it into the `admins` collection.

### Option B — One-Time Setup UI (`/admin/login`)
1. Set `ADMIN_SETUP_SECRET` in `server/.env` (or Vercel Environment Variables).
2. Open `/admin/login` — if no admin password exists yet, the one-time setup form is shown.
3. Once created, `/api/auth/setup` permanently locks (`403 Forbidden`).

---

## 2. All 16 Dedicated Admin Routes

| Route | Function |
| --- | --- |
| `/admin/login` | Secure sign-in (rate-limited, bcryptjs verification, HTTP-only cookie) |
| `/admin/dashboard` | Real-time portfolio metrics (projects, views, unread messages, downloads) |
| `/admin/profile` | Edit hero title, animated roles, bio, contact links, GitHub/LinkedIn |
| `/admin/projects` | Create, edit, feature, publish/unpublish, and delete projects |
| `/admin/skills` | Add, update, categorize, reorder, and delete technical skills |
| `/admin/education` | Manage academic degrees (MCA, BBA(CA), HSC, SSC) |
| `/admin/training` | Manage training programs (IT Expert Technology, certifications) |
| `/admin/experience` | Manage development & engineering experience timeline |
| `/admin/achievements` | Manage verified academic and engineering achievements |
| `/admin/messages` | Search, filter (`unread`/`read`/`replied`/`archived`), and delete inquiries |
| `/admin/resume` | Upload/replace PDF resume (max 5MB), edit metadata, or delete active PDF |
| `/admin/media` | Manage uploaded Cloudinary/local image & PDF assets and copy URLs |
| `/admin/analytics` | Inspect real visitor analytics, database health, and activity audit logs |
| `/admin/seo` | Edit site title, meta description, keywords, and social metadata |
| `/admin/settings` | Configure theme defaults, footer tagline, and global motion controls |
| `/admin/security` | Change administrator password and export secret-free JSON backups |

---

## 3. Production Security Controls

- **Password Storage:** `bcryptjs` hashing (12 rounds); `passwordHash` is never returned in API payloads or JSON exports.
- **Session Handling:** Signed JWT stored in an `HttpOnly`, `SameSite=None; Secure; Partitioned` (production HTTPS) cookie (`ob_admin_token`), plus in-memory Bearer token fallback (never `localStorage`).
- **Rate Limiting:** Dedicated limiters on `/api/auth/login`, `/api/auth/setup`, `/api/contact`, and `/api/ai/*`.
- **Media Persistence:** Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in Vercel backend settings so uploaded resumes and project screenshots persist permanently across serverless restarts.
