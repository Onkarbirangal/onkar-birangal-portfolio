import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

// Isolate all persistence to a temporary file so real data/portfolio.json is never modified
const tempDataFile = path.join(
  os.tmpdir(),
  `onkar-portfolio-test-${Date.now()}-${Math.random().toString(36).slice(2)}.json`
);
process.env.NODE_ENV = 'test';
process.env.PORTFOLIO_DATA_FILE = tempDataFile;
process.env.JWT_SECRET = 'integration-test-jwt-secret-at-least-32-chars-long';
process.env.ADMIN_SETUP_SECRET = 'integration-setup-secret-2026';

import { createApiApp } from '../app.js';
import {
  DEFAULT_DB_NAME,
  getDatabaseHealthSummary,
  parseAndValidateMongoUri,
} from '../config/database.js';
import { validateEnvironment } from '../config/env.js';
import { CORE_COLLECTION_MODELS } from '../models/mongooseSchemas.js';
import { portfolioStore } from '../services/store.js';
import vercelHandler from '../../api/index.js';

let server;
let baseUrl;
let adminToken = '';
let adminCookie = '';

async function apiRequest(endpoint, { method = 'GET', body, token, cookie } = {}) {
  const headers = {
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (cookie) {
    headers.Cookie = cookie;
  }

  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { status: res.status, headers: res.headers, json };
}

before(async () => {
  await portfolioStore.resetForTests();
  const app = await createApiApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  try {
    if (fs.existsSync(tempDataFile)) {
      fs.unlinkSync(tempDataFile);
    }
  } catch {
    // Ignore cleanup issues
  }
});

test('1. MongoDB Atlas & production env validation enforces database name onkar_portfolio and rejects placeholders', () => {
  const atlas = parseAndValidateMongoUri(
    'mongodb+srv://app_user:StrongPass99@cluster0.demo.mongodb.net/onkar_portfolio?retryWrites=true&w=majority'
  );
  assert.equal(atlas.valid, true);
  assert.equal(atlas.type, 'atlas');
  assert.equal(atlas.dbName, DEFAULT_DB_NAME);

  const prevEnv = {
    NODE_ENV: process.env.NODE_ENV,
    MONGODB_URI: process.env.MONGODB_URI,
    JWT_SECRET: process.env.JWT_SECRET,
  };
  try {
    process.env.NODE_ENV = 'production';
    process.env.MONGODB_URI = 'mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/onkar_portfolio';
    process.env.JWT_SECRET = 'short';
    const invalidProd = validateEnvironment();
    assert.equal(invalidProd.valid, false);
    assert.ok(invalidProd.errors.some((e) => e.includes('MONGODB_URI')));
    assert.ok(invalidProd.errors.some((e) => e.includes('JWT_SECRET')));

    process.env.MONGODB_URI =
      'mongodb+srv://portfolio_app:RealStrongPass99@cluster0.prod.mongodb.net/onkar_portfolio';
    process.env.JWT_SECRET = 'a-very-strong-production-jwt-secret-over-32-characters';
    const validProd = validateEnvironment();
    assert.equal(validProd.valid, true);
  } finally {
    process.env.NODE_ENV = prevEnv.NODE_ENV;
    if (prevEnv.MONGODB_URI === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = prevEnv.MONGODB_URI;
    process.env.JWT_SECRET = prevEnv.JWT_SECRET;
  }
});

test('2. All 16 core Mongoose schemas have explicit collection names and validate required fields & formats', async () => {
  const expectedCollections = [
    'admins',
    'profiles',
    'projects',
    'skills',
    'skillcategories',
    'education',
    'training',
    'experience',
    'achievements',
    'contactmessages',
    'resumes',
    'media',
    'sitesettings',
    'analytics',
    'activitylogs',
    'testimonials',
  ];

  assert.deepEqual(Object.keys(CORE_COLLECTION_MODELS).sort(), [...expectedCollections].sort());
  for (const name of expectedCollections) {
    assert.equal(CORE_COLLECTION_MODELS[name].collection.collectionName, name);
  }

  // Valid documents pass Mongoose 9 async validation
  await new CORE_COLLECTION_MODELS.admins({ email: 'onkar@example.com', role: 'admin' }).validate();
  await new CORE_COLLECTION_MODELS.projects({
    id: 'proj-test-1',
    slug: 'test-project',
    name: 'Test Project',
    shortDescription: 'A verified test project description.',
    category: 'MERN Stack',
  }).validate();
  await new CORE_COLLECTION_MODELS.testimonials({
    id: 'test-1',
    authorName: 'Aarav Kulkarni',
    quote: 'Delivered clean full-stack architecture on schedule.',
    rating: 5,
  }).validate();

  // Invalid documents are rejected by Mongoose schema validators
  await assert.rejects(() => new CORE_COLLECTION_MODELS.admins({ email: 'not-an-email' }).validate());
  await assert.rejects(() =>
    new CORE_COLLECTION_MODELS.projects({
      id: 'proj-bad',
      slug: 'INVALID SLUG!!',
      name: 'X',
      shortDescription: 'Too short',
      category: 'MERN',
    }).validate()
  );
  await assert.rejects(() =>
    new CORE_COLLECTION_MODELS.contactmessages({
      id: 'msg-bad',
      fullName: 'A',
      email: 'bad',
      subject: 'No',
      message: 'short',
    }).validate()
  );
});

test('3. Health & Database Health endpoints return safe status without leaking credentials or hostnames', async () => {
  const prevUri = process.env.MONGODB_URI;
  process.env.MONGODB_URI =
    'mongodb+srv://hidden_user:HiddenPass999!@cluster0.secret.mongodb.net/onkar_portfolio';
  try {
    const health = await apiRequest('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.status, 'ok');
    assert.equal(health.json.database.name, 'onkar_portfolio');

    const dbHealth = await apiRequest('/api/health/database');
    assert.ok([200, 503].includes(dbHealth.status));
    assert.equal(dbHealth.json.database.name, 'onkar_portfolio');
    assert.ok(['connected', 'disconnected'].includes(dbHealth.json.database.status));

    const combined = JSON.stringify({ health: health.json, dbHealth: dbHealth.json, summary: getDatabaseHealthSummary() });
    assert.equal(combined.includes('HiddenPass999!'), false);
    assert.equal(combined.includes('hidden_user'), false);
    assert.equal(combined.includes('cluster0.secret.mongodb.net'), false);
  } finally {
    if (prevUri === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = prevUri;
  }
});

test('4. Admin authentication protects /api/admin/* and supports setup, login, HTTP-only cookie, /auth/me, and logout', async () => {
  const blocked = await apiRequest('/api/admin/overview');
  assert.equal(blocked.status, 401);

  const setup = await apiRequest('/api/auth/setup', {
    method: 'POST',
    body: {
      email: 'onkarbirangal564@gmail.com',
      password: 'AtlasStrongPassword#2026',
      setupSecret: 'integration-setup-secret-2026',
    },
  });
  assert.equal(setup.status, 201);
  assert.ok(setup.json.token);

  const login = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: {
      email: 'onkarbirangal564@gmail.com',
      password: 'AtlasStrongPassword#2026',
    },
  });
  assert.equal(login.status, 200);
  assert.ok(login.json.token);
  adminToken = login.json.token;

  const setCookie = login.headers.get('set-cookie') || '';
  assert.ok(setCookie.includes('ob_admin_token='));
  assert.ok(setCookie.toLowerCase().includes('httponly'));
  adminCookie = setCookie.split(';')[0];

  const meWithCookie = await apiRequest('/api/auth/me', { cookie: adminCookie });
  assert.equal(meWithCookie.status, 200);
  assert.equal(meWithCookie.json.admin.email, 'onkarbirangal564@gmail.com');

  const meWithBearer = await apiRequest('/api/auth/me', { token: adminToken });
  assert.equal(meWithBearer.status, 200);
  assert.equal(meWithBearer.json.admin.role, 'admin');

  const logout = await apiRequest('/api/auth/logout', { method: 'POST', cookie: adminCookie });
  assert.equal(logout.status, 200);
  assert.equal(logout.json.success, true);
  assert.ok((logout.headers.get('set-cookie') || '').includes('ob_admin_token=;'));
});

test('5. Profile read & admin update persist immediately across API requests', async () => {
  const beforeRes = await apiRequest('/api/profile');
  assert.equal(beforeRes.status, 200);
  assert.equal(beforeRes.json.fullName, 'Onkar Ravindra Birangal');

  const updated = await apiRequest('/api/admin/profile', {
    method: 'PUT',
    token: adminToken,
    body: {
      tagline: 'Building cloud-native MERN & Python systems backed by MongoDB Atlas.',
    },
  });
  assert.equal(updated.status, 200);
  assert.equal(
    updated.json.tagline,
    'Building cloud-native MERN & Python systems backed by MongoDB Atlas.'
  );

  const afterRes = await apiRequest('/api/profile');
  assert.equal(
    afterRes.json.tagline,
    'Building cloud-native MERN & Python systems backed by MongoDB Atlas.'
  );
});

test('6. Projects CRUD + public pagination + slug fetch work end-to-end', async () => {
  const created = await apiRequest('/api/admin/projects', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'Atlas Cloud Telemetry',
      shortDescription: 'Real-time portfolio observability tool backed by MongoDB Atlas.',
      category: 'MERN Stack',
      status: 'Live',
      technologies: ['MongoDB Atlas', 'Express.js', 'React', 'Node.js'],
      featured: true,
      published: true,
    },
  });
  assert.equal(created.status, 201);
  assert.equal(created.json.slug, 'atlas-cloud-telemetry');
  const projectId = created.json.id;

  const paged = await apiRequest('/api/projects?page=1&limit=5');
  assert.equal(paged.status, 200);
  assert.equal(paged.json.projects.length, 5);
  assert.ok(paged.json.pagination.total >= 13);

  const bySlug = await apiRequest('/api/projects/atlas-cloud-telemetry');
  assert.equal(bySlug.status, 200);
  assert.equal(bySlug.json.name, 'Atlas Cloud Telemetry');

  const updated = await apiRequest(`/api/admin/projects/${projectId}`, {
    method: 'PUT',
    token: adminToken,
    body: { status: 'Completed' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.json.status, 'Completed');

  const deleted = await apiRequest(`/api/admin/projects/${projectId}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(deleted.status, 200);
  assert.equal(deleted.json.deleted, true);
});

test('7. Skills, Skill Categories, Reordering, Education, Training, Experience, Achievements, Testimonials & Settings CRUD', async () => {
  // Skill Category CRUD
  const cat = await apiRequest('/api/admin/skill-categories', {
    method: 'POST',
    token: adminToken,
    body: { name: 'Cloud & DevOps', description: 'Atlas, Vercel, CI/CD' },
  });
  assert.equal(cat.status, 201);

  const publicCats = await apiRequest('/api/skill-categories');
  assert.equal(publicCats.status, 200);
  assert.ok(publicCats.json.skillCategories.some((c) => c.id === cat.json.id));

  // Skill CRUD + Reorder
  const sk = await apiRequest('/api/admin/skills', {
    method: 'POST',
    token: adminToken,
    body: { name: 'MongoDB Atlas', category: 'Cloud & DevOps', level: 'Advanced' },
  });
  assert.equal(sk.status, 201);

  const reorder = await apiRequest('/api/admin/skills/reorder', {
    method: 'PUT',
    token: adminToken,
    body: { orderedIds: [sk.json.id] },
  });
  assert.equal(reorder.status, 200);
  assert.equal(reorder.json.skills[0].id, sk.json.id);

  assert.equal(
    (await apiRequest(`/api/admin/skills/${sk.json.id}`, { method: 'DELETE', token: adminToken })).status,
    200
  );
  assert.equal(
    (await apiRequest(`/api/admin/skill-categories/${cat.json.id}`, { method: 'DELETE', token: adminToken })).status,
    200
  );

  // Education, Training, Experience, Achievement CRUD
  const edu = await apiRequest('/api/admin/education', {
    method: 'POST',
    token: adminToken,
    body: { degree: 'Cloud Architecture Workshop', institution: 'SPPU', period: '2026' },
  });
  assert.equal(edu.status, 201);
  assert.equal(
    (await apiRequest(`/api/admin/education/${edu.json.id}`, { method: 'DELETE', token: adminToken })).status,
    200
  );

  const tr = await apiRequest('/api/admin/training', {
    method: 'POST',
    token: adminToken,
    body: { program: 'MongoDB Atlas Performance', organization: 'MongoDB University' },
  });
  assert.equal(tr.status, 201);
  assert.equal(
    (await apiRequest(`/api/admin/training/${tr.json.id}`, { method: 'DELETE', token: adminToken })).status,
    200
  );

  const exp = await apiRequest('/api/admin/experience', {
    method: 'POST',
    token: adminToken,
    body: { title: 'Backend Lead', context: 'Academic Capstone', period: '2026' },
  });
  assert.equal(exp.status, 201);
  assert.equal(
    (await apiRequest(`/api/admin/experience/${exp.json.id}`, { method: 'DELETE', token: adminToken })).status,
    200
  );

  const ach = await apiRequest('/api/admin/achievements', {
    method: 'POST',
    token: adminToken,
    body: { title: 'Zero-Downtime Atlas Migration', category: 'Engineering' },
  });
  assert.equal(ach.status, 201);
  assert.equal(
    (await apiRequest(`/api/admin/achievements/${ach.json.id}`, { method: 'DELETE', token: adminToken })).status,
    200
  );

  // Testimonials CRUD (starts empty, no fake testimonials)
  const initialTestimonials = await apiRequest('/api/testimonials');
  assert.equal(initialTestimonials.status, 200);
  assert.equal(initialTestimonials.json.testimonials.length, 0);

  const tCreated = await apiRequest('/api/admin/testimonials', {
    method: 'POST',
    token: adminToken,
    body: {
      authorName: 'Sneha Joshi',
      authorRole: 'Engineering Manager',
      organization: 'Pune Tech',
      quote: 'Onkar ships reliable full-stack MERN and Python systems cleanly.',
      rating: 5,
      published: true,
    },
  });
  assert.equal(tCreated.status, 201);

  const publishedTestimonials = await apiRequest('/api/testimonials');
  assert.equal(publishedTestimonials.json.testimonials.length, 1);

  assert.equal(
    (await apiRequest(`/api/admin/testimonials/${tCreated.json.id}`, { method: 'DELETE', token: adminToken })).status,
    200
  );

  // Settings update
  const settings = await apiRequest('/api/admin/settings', {
    method: 'PUT',
    token: adminToken,
    body: { footerTagline: 'Engineered with MERN + MongoDB Atlas' },
  });
  assert.equal(settings.status, 200);
  assert.equal(settings.json.footerTagline, 'Engineered with MERN + MongoDB Atlas');
});

test('8. Contact form submission, Admin message search/filter/status/delete, and safe backup export', async () => {
  const submit = await apiRequest('/api/contact', {
    method: 'POST',
    body: {
      fullName: 'Rohan Deshmukh',
      email: 'rohan.deshmukh@example.com',
      subject: 'Backend Engineer Opportunity',
      message: 'We saw your MERN & MongoDB Atlas portfolio and would like to connect.',
    },
  });
  assert.equal(submit.status, 201);
  assert.ok(submit.json.id);
  const msgId = submit.json.id;

  const searched = await apiRequest('/api/admin/messages?q=Atlas&status=unread', {
    token: adminToken,
  });
  assert.equal(searched.status, 200);
  assert.equal(searched.json.messages.length, 1);
  assert.equal(searched.json.messages[0].id, msgId);

  const archived = await apiRequest(`/api/admin/messages/${msgId}`, {
    method: 'PATCH',
    token: adminToken,
    body: { status: 'archived' },
  });
  assert.equal(archived.status, 200);
  assert.equal(archived.json.status, 'archived');

  const del = await apiRequest(`/api/admin/messages/${msgId}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(del.status, 200);
  assert.equal(del.json.deleted, true);

  // Export backup must never leak admin passwordHash
  const backup = await apiRequest('/api/admin/export', { token: adminToken });
  assert.equal(backup.status, 200);
  assert.equal(JSON.stringify(backup.json).includes('passwordHash'), false);
});

test('9. Vercel serverless handler (server/api/index.js) serves HTTP requests without app.listen()', async () => {
  const serverlessServer = http.createServer(vercelHandler);
  await new Promise((resolve) => serverlessServer.listen(0, '127.0.0.1', resolve));
  try {
    const port = serverlessServer.address().port;
    const res = await fetch(`http://127.0.0.1:${port}/api/health/database`);
    const body = await res.json();
    assert.ok([200, 503].includes(res.status));
    assert.equal(body.database.name, 'onkar_portfolio');
  } finally {
    await new Promise((resolve) => serverlessServer.close(resolve));
  }
});

test('10. Resume multipart PDF upload, metadata update, download counter, and delete work end-to-end', async () => {
  // Valid minimal PDF magic header bytes (%PDF-1.4)
  const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n', 'utf-8');
  const form = new FormData();
  form.append('category', 'resume');
  form.append('file', new Blob([pdfBytes], { type: 'application/pdf' }), 'onkar-test-resume.pdf');

  const uploadRes = await fetch(`${baseUrl}/api/admin/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${adminToken}`,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: form,
  });
  const uploaded = await uploadRes.json();
  assert.equal(uploadRes.status, 201);
  assert.equal(uploaded.category, 'resume');
  assert.ok(uploaded.url);

  const metaUpdate = await apiRequest('/api/admin/resume', {
    method: 'PUT',
    token: adminToken,
    body: { version: 'v2.1-test', summary: 'Verified full-stack MERN & Python resume.' },
  });
  assert.equal(metaUpdate.status, 200);
  assert.equal(metaUpdate.json.version, 'v2.1-test');

  const dl = await apiRequest('/api/resume/download', { method: 'POST' });
  assert.equal(dl.status, 200);
  assert.ok(dl.json.downloads >= 1);

  const deleted = await apiRequest('/api/admin/resume', {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(deleted.status, 200);
  assert.equal(deleted.json.deleted, true);
  assert.equal(deleted.json.resume.fileUrl, '');
});

test('11. GitHub API endpoint returns verified profile/repositories via live API or graceful fallback', async () => {
  const gh = await apiRequest('/api/github');
  assert.equal(gh.status, 200);
  assert.ok(['live', 'fallback'].includes(gh.json.source));
  assert.equal(gh.json.profile.login, 'Onkarbirangal');
  assert.ok(Array.isArray(gh.json.repositories));
  assert.ok(gh.json.repositories.length > 0);
});

test('12. Image multipart upload validates PNG magic bytes, rejects spoofed files, and cleans up via DELETE /api/admin/media/:id', async () => {
  // Valid 1x1 transparent PNG binary payload
  const pngBytes = Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
    'hex'
  );
  const validForm = new FormData();
  validForm.append('category', 'project');
  validForm.append('file', new Blob([pngBytes], { type: 'image/png' }), 'test-preview.png');

  const uploadRes = await fetch(`${baseUrl}/api/admin/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${adminToken}`,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: validForm,
  });
  const uploaded = await uploadRes.json();
  assert.equal(uploadRes.status, 201);
  assert.equal(uploaded.category, 'project');
  assert.ok(uploaded.id);

  // Reject spoofed non-PNG bytes claiming image/png
  const spoofForm = new FormData();
  spoofForm.append('category', 'image');
  spoofForm.append('file', new Blob([Buffer.from('not-a-real-png')], { type: 'image/png' }), 'spoof.png');
  const spoofRes = await fetch(`${baseUrl}/api/admin/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${adminToken}`,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: spoofForm,
  });
  assert.equal(spoofRes.status, 400);

  // Clean up uploaded media file
  const del = await apiRequest(`/api/admin/media/${uploaded.id}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(del.status, 200);
  assert.equal(del.json.deleted, true);
});

test('13. Duplicate identical contact submissions within 10 minutes are rejected with 409 Conflict', async () => {
  const payload = {
    fullName: 'Duplicate Check User',
    email: 'dupcheck@example.com',
    subject: 'Duplicate Prevention Verification',
    message: 'Testing that sending the exact same message twice does not create duplicates.',
  };
  const first = await apiRequest('/api/contact', { method: 'POST', body: payload });
  assert.equal(first.status, 201);

  const second = await apiRequest('/api/contact', { method: 'POST', body: payload });
  assert.equal(second.status, 409);

  // Clean up test message
  await apiRequest(`/api/admin/messages/${first.json.id}`, { method: 'DELETE', token: adminToken });
});

test('14. Untrusted third-party vercel.app origin is denied CORS access and blocked on cookie-auth CSRF mutations', async () => {
  const corsCheck = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://evil-attacker.vercel.app' },
  });
  assert.equal(corsCheck.headers.get('access-control-allow-origin'), null);

  // Cookie-authenticated mutation from untrusted origin without X-Requested-With must be rejected with 403
  const csrfAttempt = await fetch(`${baseUrl}/api/admin/settings`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminCookie,
      Origin: 'https://evil-attacker.vercel.app',
    },
    body: JSON.stringify({ footerTagline: 'Hijacked tagline' }),
  });
  assert.equal(csrfAttempt.status, 403);
});

