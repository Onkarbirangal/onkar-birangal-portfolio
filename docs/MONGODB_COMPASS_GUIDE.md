# MongoDB Compass Visual Management Guide (`onkar_portfolio`)

**MongoDB Compass** is the official graphical desktop tool for inspecting, querying, indexing, and exporting documents in your **MongoDB Atlas** cloud cluster (or local MongoDB instance).

> **Important:** MongoDB Compass is a **developer GUI tool only**. Your Express backend (`server/`) and Vercel production API connect directly to MongoDB Atlas via Mongoose (`server/src/config/database.js`) — Compass does **not** need to be running for your website to work.

---

## Step-by-Step: Connect MongoDB Compass to MongoDB Atlas

1. **Install MongoDB Compass** on Windows 11 from [mongodb.com/try/download/compass](https://www.mongodb.com/try/download/compass).
2. Open **MongoDB Atlas** → click **Connect** on your cluster → choose **Compass**.
3. Copy the Atlas SRV connection string:
   ```text
   mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/onkar_portfolio
   ```
   *(Replace `USERNAME`, `PASSWORD`, and `CLUSTER` with your real Atlas database user and cluster host; URL-encode any special characters in the password.)*
4. Launch **MongoDB Compass** on Windows 11.
5. Click **New Connection** → paste your Atlas SRV URI into the **URI** field.
6. Optionally click **Save & Connect**, name it **`Onkar Portfolio — Atlas`**, and pick a color badge (e.g. Emerald Green for Production).
7. Verify your current Windows 11 public IP is allowlisted in Atlas **Security → Network Access**.
8. Click **Connect**.
9. In the left sidebar, expand the **`onkar_portfolio`** database.
10. Inspect all **16 core collections** created by `npm run seed` and managed by the Admin Dashboard.

*(For offline local development with local MongoDB Community Server, create a second saved connection in Compass using `mongodb://127.0.0.1:27017/onkar_portfolio`.)*

---

## Navigating All 16 Core Collections in Compass

| Collection | Purpose | Seeded by `npm run seed`? |
| --- | --- | --- |
| `admins` | Administrator accounts (`email`, `passwordHash`, `role`) | Empty until `npm run create-admin` or `/admin/login` setup |
| `profiles` | Hero, About, Bio, Contact details, GitHub/LinkedIn (`key: "primary"`) | Yes (non-destructive `$setOnInsert`) |
| `projects` | All 12 portfolio projects with slugs, stack, screenshots, `views` | Yes (non-destructive `$setOnInsert`) |
| `skills` | Technical skills ordered by category and priority | Yes (non-destructive `$setOnInsert`) |
| `skillcategories` | Managed skill category groups & display order | Yes (non-destructive `$setOnInsert`) |
| `education` | Academic degrees (MCA, BCA, HSC, SSC) | Yes (non-destructive `$setOnInsert`) |
| `training` | Certifications and training programs (IT Expert Technology) | Yes (non-destructive `$setOnInsert`) |
| `experience` | Engineering journey & project execution timeline | Yes (non-destructive `$setOnInsert`) |
| `achievements` | Verified engineering & academic milestones | Yes (non-destructive `$setOnInsert`) |
| `contactmessages` | Real visitor inquiries submitted through the Contact form | Empty (zero fake messages) |
| `resumes` | Resume metadata, Cloudinary/PDF URL, version, download count | Yes (non-destructive `$setOnInsert`) |
| `media` | Uploaded media records (Cloudinary / local-disk metadata) | Yes (non-destructive `$setOnInsert`) |
| `sitesettings` | SEO title/meta, theme defaults, animation toggle, AI config | Yes (non-destructive `$setOnInsert`) |
| `analytics` | Real visitor page views, project views, downloads, contact events | Empty (zero fake analytics) |
| `activitylogs` | Audit trail of admin actions (creates, edits, logins, uploads) | Empty until real actions occur |
| `testimonials` | Real verified testimonials (managed via Admin CRUD) | Empty (zero fake testimonials) |

---

## Inspecting Indexes & Performance in Compass

1. Select any collection (e.g., `projects`, `contactmessages`, `analytics`).
2. Click the **Indexes** tab.
3. Verify unique and compound indexes exist (created automatically by `npm run seed` and Mongoose schemas):
   - `projects`: `slug_1` (unique), `id_1` (unique), `published_1_featured_-1_order_1`, `category_1_published_1_order_1`
   - `contactmessages`: `id_1` (unique), `status_1_createdAt_-1`
   - `skills`: `id_1` (unique), `category_1_order_1`
   - `analytics`: `id_1` (unique), `type_1_dateKey_-1`

---

## Safe Editing Rules in Compass

- **Prefer the Portfolio Admin Dashboard (`/admin`)** for routine content updates so validation rules, slug normalization, and `activitylogs` stay consistent.
- **Never edit `passwordHash` manually in Compass** — always use `npm run create-admin` or the Admin Security tab so `bcryptjs` hashing is applied properly.
- **Avoid deleting `profiles`, `resumes`, or `sitesettings` (`key: "primary"`)** while production traffic is active.
- Use Compass's **Export Collection → JSON** feature before making manual bulk edits.
