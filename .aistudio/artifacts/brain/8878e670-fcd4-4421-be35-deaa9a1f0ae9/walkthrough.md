# Security Summary

**Reviewed Files**: 112 JavaScript/JSX files across `client/src/` and `server/src/`
**Issues Resolved**: 1 (in V9) + 2 (verified from V7/V8)

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Raw HTML Reset | `client/src/components/animations/HeroDeveloperOrb.jsx` | 116 | Container DOM reset used `container.innerHTML = ""` before mounting the Three.js canvas. | Low | Fixed | Replaced with `container.replaceChildren()` so no raw HTML sink exists anywhere in `client/src/` or `server/src/`. |
| Third-Party Origin Allowlist (Verified) | `server/src/middleware/security.js` | 99 | Previously permitted arbitrary `*.vercel.app` and `*.run.app` subdomains on credentialed CORS and cookie mutation checks. | High | Fixed | Removed suffix wildcards; strictly enforces explicit configured origins (`APP_URL`, `CLIENT_URL`, `CORS_ORIGINS`, `VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_PROJECT_PRODUCTION_URL`) and local dev origins. |
| Production Admin Bootstrap (Verified) | `server/src/controllers/authController.js` | 48 | First-run `/api/auth/setup` needed a production guard against unauthenticated claiming. | High | Fixed | Requires `ADMIN_SETUP_SECRET` when `NODE_ENV=production` or `VERCEL=1` with constant-time secret verification. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server/src/config/env.js`, `.gitignore` | All private keys (`MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `CLOUDINARY_*`, `SMTP_*`) live exclusively in server `process.env`; `.env*` and local `data/portfolio.json` are gitignored; zero hardcoded secrets found. |
| Password Hashing & JWT | `server/src/services/authService.js` | Uses `bcryptjs` (12 salt rounds, plus scrypt backward compatibility), HS256 JWT tokens with 12-hour TTL, and `HttpOnly` signed cookies (`Secure; SameSite=None; Partitioned` over HTTPS). |
| NoSQL Injection Protection | `server/src/middleware/security.js` | `sanitizeNoSqlMiddleware` recursively strips `$`-prefixed operator keys and dotted paths from `req.body` and `req.query`. |
| Rate Limiting & Headers | `server/src/middleware/security.js`, `server/src/app.js` | `helmet` headers enabled; `express-rate-limit` guards login (`15/15m`), contact (`12/15m`), and AI endpoints (`30/15m`); 10-minute duplicate contact rejection (`409 Conflict`). |
| File Upload & Path Safety | `server/src/services/mediaService.js`, `server/src/validators/validation.js` | Validates actual binary magic bytes (`PNG`, `JPEG`, `WebP`, `PDF`), enforces size limits, and confines local file resolution strictly inside base directories. |
| Admin Access Control | `server/src/routes/apiRoutes.js`, `server/src/middleware/security.js` | Every `/api/admin/*` route and `/api/auth/me` requires valid admin authentication (`401 Unauthorized` when missing/invalid) and verifies Origin / `X-Requested-With` on cookie mutations (`403 Forbidden`). |

## PoC Verification

### 1. Eliminating Raw DOM `innerHTML` Sink in 3D Orb Mount

#### Summary
| Field | Value |
|---|---|
| Issue Type | Direct `innerHTML` Assignment |
| Impact | Low |
| Affected File | `client/src/components/animations/HeroDeveloperOrb.jsx:116` |
| Test Scenario | Codebase-wide scan for `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval(`, `new Function`, `child_process` |

#### How It Was Fixed
Replaced `container.innerHTML = ""` with the safe DOM API `container.replaceChildren()`, eliminating the last `innerHTML` reference in the entire frontend and backend source tree.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `HeroDeveloperOrb` mounts inside `mountRef.current` | Container element resolved |
| 2 | `container.replaceChildren()` clears child nodes directly via DOM nodes | No HTML parser invoked |
| 3 | `renderer.domElement` appended safely | **Handled Safely** |

#### Conclusion
**Fix Verified** — Zero `innerHTML`, `dangerouslySetInnerHTML`, or unsafe dynamic code execution sinks exist across all 112 JS/JSX files.

### 2. Untrusted Third-Party Hosted Origin CORS & Cookie Mutation Rejection (Re-Verified)

#### Summary
| Field | Value |
|---|---|
| Issue Type | Cross-Origin Access & Cookie Mutation Protection |
| Impact | High |
| Affected File | `server/src/middleware/security.js:99-136` |
| Test Scenario | Request with `Origin: https://evil-attacker.vercel.app` attempting cookie-authenticated `PUT /api/admin/settings` without `X-Requested-With` |

#### How It Was Fixed
Removed `.vercel.app`/`.run.app` suffix wildcards and enforced exact allowlist matching in `isOriginAllowed()`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Cross-origin mutation arrives with `Origin: https://evil-attacker.vercel.app` | Enters CORS and `requireAdminAuth` |
| 2 | `isOriginAllowed()` checks normalized origin against exact `allowedOrigins` Set | Returns `false` (`Access-Control-Allow-Origin` omitted) |
| 3 | `requireAdminAuth()` evaluates cookie mutation without valid origin or `X-Requested-With` | Returns `403 Forbidden` (**Handled Safely**) |

#### Conclusion
**Fix Verified** — Automated integration test #14 and unit test #61 confirm untrusted third-party domains are denied both CORS headers and cookie-authenticated mutations.
