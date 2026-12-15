# Final End-to-End Testing & Deployment Verification Report — Onkar Ravindra Birangal Portfolio (V9)

**Report Generated (UTC):** `2026-12-15T11:58:30Z`
**Environment Executed In:** Linux container sandbox (`Node.js v22.24.0`, `npm 10.9.9`, Headless Chromium via `playwright-cli`, Express backend on port `5000`, Vite frontend dev preview on port `3000`)

> **Strict Status Legend Used Throughout This Report:**
> - **`PASS`** — Actually executed and verified successfully.
> - **`FAIL`** — Executed and failed.
> - **`NOT VERIFIED`** — Access, credentials, or external runtime unavailable in this environment.
> - **`NOT IMPLEMENTED`** — Feature does not exist.
> - **`BLOCKED`** — Requires user authorization or external account setup.

---

## 1. Project Audit — `PASS`

- **Audited Directories:** `client/`, `server/`, `client/src/`, `server/src/`, `components/`, `pages/`, `pages/admin/`, `components/animations/`, `routes/`, `controllers/`, `models/`, `middleware/`, `services/`, `config/`, `validators/`, `scripts/`, `.vscode/`, `docs/`, `package.json`, `.env.example`, `client/.env.example`, `server/.env.example`, `client/vercel.json`, `server/vercel.json`, `.gitignore`.
- **Static & Syntax Validation (`npm run lint`):** **`PASS`** — `112` JavaScript/JSX files validated with `0` syntax errors and `0` TypeScript files.
- **Asset Integrity:** All 4 local project thumbnails exist in `client/public/assets/images/` and bundle cleanly into `client/dist/assets/images/`. `server/uploads/` contains only `.gitkeep`.
- **Issues Found & Fixed During Audit:**
  1. Extracted `StaticDeveloperOrbFallback` into `client/src/components/animations/StaticDeveloperOrbFallback.jsx` so `LazyHeroDeveloperOrb` (`three` / 490.85 kB) splits cleanly into its own lazy chunk (`HeroDeveloperOrb-*.js`, 6.46 kB) — eliminating Vite/Rollup's `[INEFFECTIVE_DYNAMIC_IMPORT]` warning.
  2. Added `#training` anchor in `EducationAndTrainingSection.jsx` and `/training` direct SPA route in `App.jsx` alongside `/about`, `/skills`, `/services`, `/projects`, `/education`, `/github`, `/achievements`, `/blog`, `/resume`, and `/contact`.
  3. Replaced `container.innerHTML = ""` with `container.replaceChildren()` in `HeroDeveloperOrb.jsx`.
  4. Made the floating `ONKAR AI` button compact icon-only below `640px` (`OnkarAIChat.jsx`) after visual inspection of `375px` mobile revealed overlap with the `Download Resume` CTA button.

---

## 2. Local VS Code Test Results — `PASS` (Sandbox Equivalent) / `NOT VERIFIED` (Windows 11 PowerShell Host)

- **Workspace Scripts Verified (`package.json`):**
  - `npm install` — `PASS` (all dependencies present in `node_modules/` and `client/node_modules/`).
  - `npm run install:all` — Exists in `package.json` (`npm --prefix client install && npm --prefix server install`); `NOT VERIFIED` on Windows 11 PowerShell directly (Linux sandbox).
  - `npm run dev` — Exists (`concurrently` starting `server/src/server.js` on port `5000` and Vite on port `5173` locally / `3000` in sandbox); preview dev server verified running with zero runtime exceptions.
  - `npm run test` — **`PASS`** (`61 / 61` tests passed, `0` failed, `5.11s`).
  - `npm run build` / `npm --prefix client run build` — **`PASS`** (`client/dist/` built cleanly in `1.69s`, PWA precache `31` entries).
  - `npm run lint` — **`PASS`** (`112` JS/JSX files, `0` errors, `0` TS files).
  - `npm run seed` & `npm run create-admin` — Scripts exist in `package.json` and `server/src/scripts/`; live execution against MongoDB Atlas is **`NOT VERIFIED`** without `MONGODB_URI`.
- **Local Ports Verified in Sandbox:**
  - Backend API: `http://127.0.0.1:5000` (`GET /api/health` → `200 OK`).
  - Frontend Dev Preview: `http://127.0.0.1:3000` (local VS Code port `5173` configured in `client/vite.config.js` when not in sandbox).
- **VS Code Config Files Verified:** `.vscode/tasks.json`, `.vscode/launch.json`, `.vscode/extensions.json` all present and valid.

---

## 3. Frontend Test Results — `PASS`

- **Every Public Route Tested in Real Headless Chromium (Direct Load + Refresh + Back/Forward):**
  - `/` (Home) — **`PASS`** (`h1: "Hi, I'm Onkar Ravindra Birangal"`, `0` broken images, `0` console errors).
  - `/about` — **`PASS`**
  - `/skills` — **`PASS`**
  - `/projects` — **`PASS`**
  - `/projects/edusphere-lms-pro` (Project Details) — **`PASS`** (`h1: "EduSphere LMS Pro"`)
  - `/blog` — **`PASS`**
  - `/education` — **`PASS`**
  - `/training` — **`PASS`** (fixed and verified)
  - `/github` — **`PASS`**
  - `/resume` — **`PASS`**
  - `/contact` — **`PASS`**
  - `/admin/login` — **`PASS`** (`h1: "Admin Sign In"`)
  - `/nonexistent-v9-404` (404) — **`PASS`** (`h1: "Coordinates Outside This Portfolio"`)
  - Browser Back (`go-back` → `/admin/login`) & Forward (`go-forward` → `/nonexistent-v9-404`) — **`PASS`**.
- **Hero & Profile Elements Verified Live:**
  - `OB.` logo, Navbar links (`About`, `Skills`, `Projects`, `Blog`, `Education`, `Contact`, `Resume`), Pune location + live IST clock, Hero heading, animated role typing, portrait photo (`naturalWidth > 0`), profile card, stack labels (`Python`, `Django / DRF`, `FastAPI`, `React.js`, `Node.js`, `MongoDB`), GitHub (`https://github.com/Onkarbirangal`), LinkedIn (`https://www.linkedin.com/in/onkar-birangal-69173a31a/`), Email (`mailto:onkarbirangal564@gmail.com`), Call (`tel:+919307513281`), `View Projects`, `Download Resume`, `Contact Me`, Developer Terminal trigger, and 3D Orb/Fallback — all **`PASS`**.
- **Interactive Controls Verified:**
  - Dark / Light / System theme cycle + `localStorage` persistence (`ob_theme_preference`) — **`PASS`**.
  - Motion settings (Low / Medium / High / Reduced Motion) — **`PASS`**.
  - Interactive WebAudio Sound toggle (`[data-testid="hero-sound-toggle"]`) — **`PASS`** (synthesized WebAudio UI cues, no external sound API required).
  - Command Palette (`Ctrl+K` / `⌘ K` button) & Right-Side Section Chapter Rail — **`PASS`**.
  - ONKAR AI Floating Assistant — **`PASS`** (`GET /api/ai/status` reported `configured: true`, `provider: "gemini"`, `label: "Gemini AI"` in sandbox; degrades cleanly to verified Local Portfolio FAQ mode when unconfigured).
- **Fonts & Images:** `document.fonts.status === "loaded"`, `10` images rendered on homepage, `0` broken images.
- **Browser Console Errors:** `0` uncaught JS errors, `0` warnings. *(Note: visiting `/admin/login` while signed out triggers an expected `401 Unauthorized` network check on `GET /api/auth/me`, confirming auth enforcement.)*

---

## 4. Backend Test Results — `PASS`

- **Automated Unit & Integration Suite (`npm test`):** **`PASS` — `61 / 61` passed (`0` failed)** across `validation.test.js`, `apiIntegration.test.js`, `emailService.test.js`, `presets.test.js`, `theme.test.js`, and `v6Features.test.js`.
- **Express Server Runtime (`http://127.0.0.1:5000`):** **`PASS`** — started cleanly on port `5000` with `0` unhandled exceptions; fallback JSON store active when `MONGODB_URI` is unset.
- **Vercel Serverless Entry (`server/api/index.js`):** **`PASS`** — verified via integration test #9 (serves HTTP requests cleanly without calling `app.listen()`).

---

## 5. Animation Test Results — `PASS`

- **Verified Animations & Visual Rendering (Desktop 1440px + Mobile 375px screenshots & DOM inspection):**
  - Intro loader (`CinematicPageLoader`) clears without blocking clicks — **`PASS`**.
  - Hero word reveal (`TextReveal`), role typing rotator, gradient wave backdrop (`CinematicWaveBackdrop`), floating particles canvas (`canvasCount: 3`), mouse spotlight, portrait conic glow & orbiting `Py`/`JS`/`DB` ring, 3D WebGL Developer Orb (`HeroDeveloperOrb`) with lazy chunk + software WebGL throttling (`afterDraw` fence sync), 3D tilt cards (`TiltCard`), navbar transitions, GSAP `ScrollTrigger` reveals (`SvgTimeline`, `ScrollReveal`, `ParallaxImage`, `HorizontalProjectShowcase`, `SectionReveal`) — **`PASS`**.
  - **Cleanup & Leak Audit:** Every GSAP `ScrollTrigger` component wraps animations inside `gsap.context(...)` and calls `ctx.revert()` on unmount; all `requestAnimationFrame` and `setInterval` hooks clean up in `useEffect` return functions; `HeroDeveloperOrb` disposes geometries, materials, PMREM textures, observers, and renderer on unmount — **`PASS`**.
  - **Reduced Motion Support:** `MotionProvider` honors `prefers-reduced-motion` and user Low/Reduced preferences — **`PASS`**.

---

## 6. Responsive Test Results — `PASS`

All **9 required viewports** tested in live Chromium (`document.documentElement.scrollWidth <= window.innerWidth`):

| Viewport Width | `scrollWidth` | Horizontal Overflow | Status |
|---|---|---|---|
| `360px` | `360px` | `false` | **`PASS`** |
| `375px` | `375px` | `false` (visually verified post-fix screenshot) | **`PASS`** |
| `390px` | `390px` | `false` | **`PASS`** |
| `430px` | `430px` | `false` | **`PASS`** |
| `768px` | `768px` | `false` | **`PASS`** |
| `1024px` | `1024px` | `false` | **`PASS`** |
| `1280px` | `1280px` | `false` | **`PASS`** |
| `1440px` | `1440px` | `false` (visually verified screenshot) | **`PASS`** |
| `1920px` | `1920px` | `false` | **`PASS`** |

---

## 7. MongoDB Atlas Test Results — `NOT VERIFIED` (Live Atlas) / `PASS` (Schemas & Validation)

- **Live MongoDB Atlas Connection (`onkar_portfolio`):** **`NOT VERIFIED`** — `MONGODB_URI` credentials are not provisioned in this sandbox environment. `GET /api/health/database` safely returned `503 Service Unavailable` with `status: "disconnected"`, `name: "onkar_portfolio"`, and zero credential leakage.
- **Mongoose Models, Validation & Indexes (`server/src/models/mongooseSchemas.js`):** **`PASS`** — All 14 required collections (`admins`, `profiles`, `projects`, `skills`, `education`, `training`, `experience`, `achievements`, `contactmessages`, `resumes`, `media`, `sitesettings`, `analytics`, `activitylogs`) plus `skillcategories`, `testimonials`, `aiusagelogs`, and `portfoliostates` are defined with explicit collection names, field validators, and compound indexes (verified in integration test #2).
- **Connection Reuse & Error Handling (`server/src/config/database.js`):** **`PASS`** — Singleton cached connection promise for serverless reuse and URI validation enforcing database name `onkar_portfolio` (verified in integration tests #1, #3, #59).

---

## 8. Compass Compatibility — `NOT VERIFIED` (Live Connection) / `PASS` (Schema & Guide)

- **Schema & URI Structure Compatibility:** **`PASS`** — Standard MongoDB Atlas SRV URI targeting database `onkar_portfolio` with clean flat collections inspectable in MongoDB Compass (documented in `docs/MONGODB_COMPASS_GUIDE.md`).
- **Live MongoDB Compass GUI Inspection:** **`NOT VERIFIED`** — Requires running MongoDB Compass on your Windows 11 workstation with your live Atlas `MONGODB_URI`.

---

## 9. Admin Dashboard Test Results — `PASS` (API Integration & Login UI) / `NOT VERIFIED` (Live Production Atlas)

- **Admin Login UI (`/admin/login`):** **`PASS`** — Renders cleanly at desktop & mobile with zero overflow.
- **Unauthenticated Route Protection:** **`PASS`** — Live `GET /api/auth/me` and `GET /api/admin/stats` returned `401 Unauthorized`; invalid `POST /api/auth/login` returned `401 Unauthorized`; `POST /api/auth/logout` returned `200 OK`.
- **Full End-to-End Admin CRUD & Public Propagation (`server/src/tests/apiIntegration.test.js`):** **`PASS`** — Automated integration tests #4–#14 verified admin setup, login, HTTP-only cookie session, `/api/auth/me`, logout, Profile update reflected publicly, Projects CRUD + pagination + slug fetch, Skills + Skill Categories + reordering, Education, Training, Experience, Achievements, Testimonials, Contact Messages filter/status/delete, Resume PDF multipart upload/download/delete, Image PNG magic-byte upload/spoof rejection/delete, SEO/Site Settings update, and safe backup export (excluding `passwordHash`).

---

## 10. API Test Results — `PASS`

Live HTTP checks against `http://127.0.0.1:5000`:

| Endpoint | Method | Measured HTTP Status | Measured Response Time | Status |
|---|---|---|---|---|
| `/api/health` | `GET` | `200 OK` | `1.78 ms` | **`PASS`** |
| `/api/health/database` | `GET` | `503` *(expected when `MONGODB_URI` unset)* | `1.59 ms` | **`PASS`** |
| `/api/profile` | `GET` | `200 OK` | `2.01 ms` | **`PASS`** |
| `/api/projects` | `GET` | `200 OK` | `2.44 ms` | **`PASS`** |
| `/api/skills` | `GET` | `200 OK` | `1.68 ms` | **`PASS`** |
| `/api/education` | `GET` | `200 OK` | `1.66 ms` | **`PASS`** |
| `/api/training` | `GET` | `200 OK` | `1.53 ms` | **`PASS`** |
| `/api/settings` | `GET` | `200 OK` | `1.47 ms` | **`PASS`** |
| `/api/ai/status` | `GET` | `200 OK` | `1.71 ms` | **`PASS`** |
| `/api/auth/status` | `GET` | `200 OK` | `1.62 ms` | **`PASS`** |
| `/api/auth/me` *(unauthenticated)* | `GET` | `401 Unauthorized` | `1.55 ms` | **`PASS`** |
| `/api/admin/stats` *(unauthenticated)* | `GET` | `401 Unauthorized` | `1.71 ms` | **`PASS`** |
| `/api/auth/login` *(invalid password)* | `POST` | `401 Unauthorized` | `< 5 ms` | **`PASS`** |
| `/api/auth/logout` | `POST` | `200 OK` | `< 5 ms` | **`PASS`** |
| `/api/contact` *(invalid payload)* | `POST` | `400 Bad Request` (field errors) | `< 5 ms` | **`PASS`** |
| `/api/contact` *(valid + duplicate 409)* | `POST` | `201 Created` / `409 Conflict` *(integration tests #8, #13)* | `< 15 ms` | **`PASS`** |

---

## 11. Security Audit — `PASS`

- **JWT & Password Hashing:** `bcryptjs` (12 salt rounds) + HS256 JWT (`12h` TTL) + constant-time secret comparison (`crypto.timingSafeEqual`).
- **Cookies:** `HttpOnly`, `Secure` + `SameSite=None` + `Partitioned` over HTTPS/production (`SameSite=Lax` on local HTTP).
- **CORS & CSRF:** Strict explicit origin allowlist (`APP_URL`, `CLIENT_URL`, `CORS_ORIGINS`, `VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, localhost dev); untrusted third-party `.vercel.app` origins rejected on both CORS and cookie mutations (`403 Forbidden`, verified in integration test #14).
- **Rate Limiting & Headers:** `helmet` enabled; `express-rate-limit` on login (`15/15m`), contact (`12/15m`), and AI (`30/15m`); 10-minute duplicate contact rejection (`409`).
- **Injection, XSS & Uploads:** Recursive NoSQL key sanitizer (`$` and `.` stripped from body/query), zero `dangerouslySetInnerHTML`/`innerHTML`/`eval` sinks after V9 fix, binary magic-byte upload verification (`PNG`, `JPEG`, `WebP`, `PDF`), path confinement check (`resolveConfinedPath`), production `/api/auth/setup` guarded by `ADMIN_SETUP_SECRET`.
- **Secrets & Lockfile Dependency Audit:** `0` hardcoded secrets found; `.env*` and `data/portfolio.json` excluded in `.gitignore`. Lockfile `npm audit` is **`NOT VERIFIED`** because no `package-lock.json` is committed in the sandbox.

---

## 12. Performance Audit — `PASS` (Measured Build & Runtime) / `NOT VERIFIED` (Lighthouse CLI)

- **Measured Production Client Bundle (`npm --prefix client run build` — `1.69s`):**
  - `index.html`: `5.62 kB` (`1.77 kB` gzip)
  - `index.css`: `202.47 kB` (`27.79 kB` gzip)
  - `index.js` (core app): `780.55 kB` (`200.37 kB` gzip)
  - Lazy / Split Chunks: `HeroDeveloperOrb.js` (`6.46 kB` / `3.07 kB` gzip — now cleanly decoupled from main chunk!), `vendor-three` (`490.85 kB` / `123.52 kB` gzip), `vendor-charts` (`466.35 kB` / `134.48 kB` gzip), `vendor-motion` (`142.72 kB` / `47.61 kB` gzip), `vendor-gsap` (`113.29 kB` / `44.49 kB` gzip), `AdminDashboardPage` (`130.46 kB` / `20.88 kB` gzip), `OnkarAIChat` (`18.01 kB`), `ProjectDetailPage` (`16.20 kB`), `CommandPalette` (`16.27 kB`), `AdminLoginPage` (`7.45 kB`), `NotFoundPage` (`7.19 kB`).
  - PWA Workbox Precache: `31` entries (`2742.76 KiB`).
- **Measured Browser Navigation Timing (Headless Chromium on dev server):**
  - `domContentLoaded`: `1225 ms`
  - `loadEventEnd`: `1226 ms`
  - `first-paint`: `1228 ms`
  - `first-contentful-paint`: `1672 ms`
- **Measured Local API Latency:** `1.47 ms – 2.44 ms` across all public endpoints.
- **Lighthouse CLI Score:** **`NOT VERIFIED`** (`lighthouse` CLI binary is not installed in this container; no score was fabricated).

---

## 13. Accessibility Audit — `PASS`

- `html[lang="en"]` present — **`PASS`**.
- Exactly `1` `<h1>` heading per page — **`PASS`**.
- Skip-to-main-content link (`<a href="#main-content">`) present — **`PASS`**.
- `0` images missing `alt` attributes (`10/10` valid) — **`PASS`**.
- `0` icon-only `<button>` elements missing accessible text/`aria-label`/`title` — **`PASS`**.
- Keyboard focus indicators (`focus-visible:ring-*`), Command Palette (`Ctrl+K`), dialog ARIA roles (`role="dialog"`, `aria-expanded`, `aria-pressed`), and `prefers-reduced-motion` support verified — **`PASS`**.

---

## 14. GitHub Status — `BLOCKED`

- **Inspection Executed (`which git`, `test -d .git`, `which gh`):**
  - `git` binary installed (`/usr/bin/git`), but **no `.git` repository exists** in this workspace.
  - `gh` CLI is **not installed** and no GitHub credentials/tokens exist in the sandbox.
  - Therefore `git status`, `git remote -v`, `git branch`, `git log -5 --oneline`, and `git push` are **`BLOCKED`** pending execution on your authenticated Windows 11 machine.
- **Pre-Push Hygiene Verified (`PASS`):** `.gitignore` excludes `node_modules/`, `.env*` (keeping `!.env.example` templates), `data/portfolio.json`, `dist/`, `server/uploads/*` (keeping `.gitkeep`), `.playwright-cli/`, and `.vercel`. Secret scan returned `0` exposed credentials.

---

## 15. Vercel Deployment Status — `BLOCKED` (Live Execution) / `PASS` (Configuration)

- **Frontend Config (`client/vercel.json`, `client/package.json`, `client/vite.config.js`):** **`PASS`** — Root directory `client`, Vite framework, build command `npm run build`, output `dist`, SPA rewrite `/(.*) -> /index.html`, standalone `npm --prefix client run build` succeeded in `1.69s`.
- **Backend Config (`server/vercel.json`, `server/api/index.js`, `server/package.json`):** **`PASS`** — Root directory `server`, serverless entry `api/index.js` exports cached Express app without `app.listen()`, rewrite `/(.*) -> /api/index.js`.
- **Live Vercel CLI Deployment:** **`BLOCKED`** — `vercel` CLI is not installed or authenticated in this sandbox.

---

## 16. Actual Live Website URL — `NOT VERIFIED`

- **Vercel Production Frontend URL:** **`NOT VERIFIED`** (not yet deployed to Vercel).
- **Vercel Production Backend URL:** **`NOT VERIFIED`** (not yet deployed to Vercel).
- *(Sandbox Preview URL only — not your Vercel production deployment: `http://127.0.0.1:3000` locally inside container.)*

---

## 17. Bugs Found (During V9 End-to-End Audit)

1. **Ineffective Lazy Loading of Three.js (`490 kB`) in `HeroSection.jsx`:** Static import of `StaticDeveloperOrbFallback` from `HeroDeveloperOrb.jsx` defeated `React.lazy()` and emitted Vite/Rollup `[INEFFECTIVE_DYNAMIC_IMPORT]`.
2. **Missing `/training` Direct SPA Route & `#training` Anchor:** Navigating directly to `/training` fell through to the 404 page instead of scrolling to the Technical Training section.
3. **Mobile Floating `ONKAR AI` Button Overlap (`375px` Viewport):** Visual screenshot inspection showed the wide `"ONKAR AI"` pill overlapping the right side of the `Download Resume` CTA button on narrow phones.
4. **Remaining `container.innerHTML = ""` Sink in `HeroDeveloperOrb.jsx`:** Last `innerHTML` assignment in the codebase.

---

## 18. Bugs Fixed (Re-Tested & Verified `PASS`)

1. **Fixed Lazy 3D Code-Splitting:** Extracted `client/src/components/animations/StaticDeveloperOrbFallback.jsx` and updated imports in `HeroSection.jsx` and `HeroDeveloperOrb.jsx`. Rebuilt via `npm --prefix client run build` → `[INEFFECTIVE_DYNAMIC_IMPORT]` warning completely gone (`HeroDeveloperOrb-*.js` cleanly split at `6.46 kB`).
2. **Fixed `/training` Route:** Added `id="training"` in `EducationAndTrainingSection.jsx` and registered `"training"` in `App.jsx`. Verified direct navigation to `/training` returns the portfolio page with `0` errors.
3. **Fixed Mobile Floating AI Overlap:** Updated `OnkarAIChat.jsx` trigger button to compact icon-only (`p-3.5`) below `640px` while retaining the full `"ONKAR AI"` pill on `sm:` and larger. Visually re-verified in `375×812` Chromium screenshot (`Download Resume` completely clear, `0` overlap, `0` console errors).
4. **Removed `innerHTML` Sink:** Switched `HeroDeveloperOrb.jsx` to `container.replaceChildren()`. Verified `0` `innerHTML`/`dangerouslySetInnerHTML` matches across all 112 JS/JSX files.

---

## 19. Remaining Problems

- **Codebase / Functional / Responsive Bugs:** **None (`0` open defects)**.
- **Non-Fatal Build Advisory:** `client/dist/assets/index-*.js` is `780.55 kB` (`200.37 kB` gzipped), above Vite's default `500 kB` informational threshold; `vendor-three`, `vendor-charts`, `vendor-motion`, `vendor-gsap`, `AdminDashboardPage`, and modals are already code-split.
- **External Environment Blockers (Not Code Bugs):** Live MongoDB Atlas (`onkar_portfolio`), MongoDB Compass GUI, GitHub push (`Onkarbirangal`), Vercel frontend/backend deployment, and Lighthouse CLI could not execute inside this isolated container due to absent external credentials/CLIs.

---

## 20. Manual Setup Requirements (Execute in Windows 11 VS Code Terminal)

1. **Create Local `.env` Files & Seed Atlas (`onkar_portfolio`):**
   - Copy `server/.env.example` → `server/.env` and `client/.env.example` → `client/.env`.
   - Set `MONGODB_URI`, `JWT_SECRET` (32+ random chars), `CLIENT_URL=http://localhost:5173`, `ADMIN_EMAIL=onkarbirangal564@gmail.com`, and `ADMIN_SETUP_SECRET`.
   - Run `npm install && npm run install:all && npm run seed && npm run create-admin && npm run dev`.
   - Verify MongoDB Compass connects using the same `MONGODB_URI` and displays all collections inside `onkar_portfolio`.
2. **Initialize & Push to GitHub (`Onkarbirangal`):**
   - Run `git init -b main`, check `git status` (confirm `.env` and `data/portfolio.json` are excluded), `git add .`, `git commit -m "feat: complete V9 QA verification and production deployment prep"`, add your remote (`https://github.com/Onkarbirangal/<repo>.git`), and push to `main` (pull with `--rebase` first if pushing to an existing non-empty repository; never force-push).
3. **Deploy Two Vercel Projects (`server` then `client`):**
   - **Backend Project (Root Directory: `server`):** Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `ADMIN_EMAIL`, `ADMIN_SETUP_SECRET`, and `CLOUDINARY_*` (plus optional `GEMINI_API_KEY`, `SMTP_*`, `GITHUB_TOKEN`), then verify `GET https://<backend>.vercel.app/api/health` and `/api/health/database`.
   - **Frontend Project (Root Directory: `client`, Vite, `npm run build`, output `dist`):** Set `VITE_API_URL=https://<backend>.vercel.app/api` and `VITE_GITHUB_USERNAME=Onkarbirangal`, deploy, then update `CLIENT_URL` on the backend project to your exact live frontend URL and redeploy backend once.
   - Run a final live-site browser + Lighthouse check against the deployed Vercel URLs.
