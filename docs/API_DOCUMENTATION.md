# REST API Documentation (`onkar-portfolio-api`)

Base URLs:
- **Local Development:** `http://localhost:5000/api`
- **Production (Vercel):** `https://<YOUR-BACKEND-DOMAIN>.vercel.app/api`

All mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`) include `X-Requested-With: XMLHttpRequest` for CSRF defense-in-depth alongside strict CORS allowlisting and NoSQL operator sanitization.

---

## 1. Health Monitoring

| Method | Endpoint | Auth | Response |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | `200 OK` — API runtime, storage mode, safe DB summary (`status`, `name`, `available`), media storage status |
| `GET` | `/api/health/database` | Public | `200 OK` when connected / `503 Service Unavailable` when disconnected — `{ success, api, environment, database: { status, name: "onkar_portfolio", available } }` (zero secrets/hostnames) |

---

## 2. Public Portfolio Endpoints

| Method | Endpoint | Query Params | Description |
| --- | --- | --- | --- |
| `GET` | `/api/portfolio` | — | Full hydrated public portfolio payload |
| `GET` | `/api/profile` | — | Profile, bio, contact links, hero metadata |
| `GET` | `/api/projects` | `category`, `search`, `featured`, `page`, `limit` | Published projects with filtering & pagination |
| `GET` | `/api/projects/:slug` | — | Single project details by URL slug (records real `project_view`) |
| `GET` | `/api/skills` | `category`, `page`, `limit` | Ordered technical skills |
| `GET` | `/api/skill-categories` | — | Managed skill category groups |
| `GET` | `/api/education` | — | Academic education timeline |
| `GET` | `/api/training` | — | Training & certifications |
| `GET` | `/api/experience` | — | Practical development timeline |
| `GET` | `/api/achievements` | — | Verified achievements |
| `GET` | `/api/testimonials` | — | Published testimonials (empty until added by admin) |
| `GET` | `/api/resume` | — | Active resume metadata & download count |
| `POST` | `/api/resume/download` | — | Increments real resume download counter |
| `GET` | `/api/github` | — | Live GitHub profile & repositories (`Onkarbirangal`) |
| `GET` | `/api/settings` | — | Site title, SEO meta, theme defaults, animation flag |
| `POST` | `/api/analytics/visit` | — | Records real page visit (`{ path, referrer }`) |
| `POST` | `/api/contact` | — | Rate-limited contact form (`fullName`, `email`, `subject`, `message`, honeypot `website`) -> `201 Created` |

---

## 3. Authentication Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/auth/status` | Public | Checks whether one-time admin setup is still required |
| `POST` | `/api/auth/setup` | Public (one-time) | Creates initial bcryptjs admin account (`email`, `password`, optional `setupSecret`) -> `201` (locked `403` once configured) |
| `POST` | `/api/auth/login` | Public | Verifies bcryptjs hash, sets HTTP-only cookie (`ob_admin_token`), returns JWT + admin profile -> `200` |
| `POST` | `/api/auth/logout` | Public | Clears `ob_admin_token` cookie -> `200 { success: true }` |
| `GET` | `/api/auth/me` | Admin | Returns authenticated admin identity -> `200` |
| `POST` | `/api/auth/change-password` | Admin | Validates `currentPassword` and hashes `newPassword` -> `200` |

---

## 4. Protected Admin CRUD Endpoints

All endpoints below require a valid `ob_admin_token` HTTP-only cookie or `Authorization: Bearer <token>` header (`401 Unauthorized` otherwise).

| Resource | Endpoints |
| --- | --- |
| **Overview & System** | `GET /api/admin/overview`, `GET /api/admin/stats`, `GET /api/admin/system-status`, `GET /api/admin/export` |
| **Profile** | `PUT /api/admin/profile` |
| **Projects** | `GET /api/admin/projects`, `POST /api/admin/projects`, `PUT /api/admin/projects/:id`, `DELETE /api/admin/projects/:id` |
| **Skills** | `POST /api/admin/skills`, `PUT /api/admin/skills/reorder`, `PUT /api/admin/skills/:id`, `DELETE /api/admin/skills/:id` |
| **Skill Categories** | `GET /api/admin/skill-categories`, `POST /api/admin/skill-categories`, `PUT /api/admin/skill-categories/:id`, `DELETE /api/admin/skill-categories/:id` |
| **Education** | `POST /api/admin/education`, `PUT /api/admin/education/:id`, `DELETE /api/admin/education/:id` |
| **Training** | `POST /api/admin/training`, `PUT /api/admin/training/:id`, `DELETE /api/admin/training/:id` |
| **Experience** | `POST /api/admin/experience`, `PUT /api/admin/experience/:id`, `DELETE /api/admin/experience/:id` |
| **Achievements** | `POST /api/admin/achievements`, `DELETE /api/admin/achievements/:id` |
| **Testimonials** | `GET /api/admin/testimonials`, `POST /api/admin/testimonials`, `PUT /api/admin/testimonials/:id`, `DELETE /api/admin/testimonials/:id` |
| **Contact Messages** | `GET /api/admin/messages?q=&status=&page=&limit=`, `PATCH /api/admin/messages/:id`, `DELETE /api/admin/messages/:id` |
| **Resume & Media** | `PUT /api/admin/resume`, `DELETE /api/admin/resume`, `POST /api/admin/upload` (`multipart/form-data`), `DELETE /api/admin/media/:id` |
| **Settings & SEO** | `PUT /api/admin/settings` |
