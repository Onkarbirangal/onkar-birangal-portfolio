import crypto from 'crypto';
import { resolveBackendPort } from '../config/env.js';
import { sendContactNotification } from '../services/emailService.js';
import { fetchGitHubData } from '../services/githubService.js';
import { getMediaStorageStatus } from '../services/mediaService.js';
import { portfolioStore } from '../services/store.js';
import {
  filterProjects,
  filterSkills,
  sanitizePlainText,
  validateContactInput,
} from '../validators/validation.js';

function paginateArray(items, query = {}) {
  const total = items.length;
  const hasPagination = query.page !== undefined || query.limit !== undefined;
  if (!hasPagination) {
    return {
      items,
      pagination: { page: 1, limit: total || 1, total, totalPages: 1 },
    };
  }
  const page = Math.max(1, Number.parseInt(String(query.page || '1'), 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(String(query.limit || '20'), 10) || 20));
  const start = (page - 1) * limit;
  const paged = items.slice(start, start + limit);
  return {
    items: paged,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export function getHealth(_req, res) {
  const dbStatus = portfolioStore.getDatabaseStatus();
  const mediaStatus = getMediaStorageStatus();
  const isProdOrStrict =
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL === '1' ||
    process.env.REQUIRE_MONGODB === 'true';

  const healthy = isProdOrStrict ? dbStatus.available : true;
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    service: 'onkar-portfolio-api',
    environment: process.env.NODE_ENV || 'development',
    runtime: process.env.VERCEL === '1' ? 'vercel-serverless' : 'node-express',
    port: process.env.VERCEL === '1' ? null : resolveBackendPort(),
    storage: dbStatus.mode,
    database: {
      status: dbStatus.status,
      name: dbStatus.name,
      available: dbStatus.available,
    },
    mediaStorage: {
      provider: mediaStatus.provider,
      permanentCloudConfigured: mediaStatus.permanentCloudConfigured,
    },
    timestamp: new Date().toISOString(),
  });
}

// Dedicated database health endpoint — never exposes credentials, secrets, or internal hostnames
export function getDatabaseHealth(_req, res) {
  const dbStatus = portfolioStore.getDatabaseStatus();
  const connected = dbStatus.available;

  res.status(connected ? 200 : 503).json({
    success: connected,
    api: 'ok',
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStatus.status,
      name: dbStatus.name,
      available: connected,
      ...(connected ? {} : { message: dbStatus.message }),
    },
    timestamp: new Date().toISOString(),
  });
}

export function getPortfolio(_req, res) {
  const s = portfolioStore.getState();
  res.json({
    profile: s.profile,
    projects: filterProjects(s.projects, { publishedOnly: true }),
    skills: [...s.skills].sort((a, b) => a.order - b.order),
    skillCategories: [...(s.skillCategories || [])].sort((a, b) => a.order - b.order),
    education: [...s.education].sort((a, b) => a.order - b.order),
    training: [...s.training].sort((a, b) => a.order - b.order),
    experience: [...s.experience].sort((a, b) => a.order - b.order),
    achievements: [...s.achievements].sort((a, b) => a.order - b.order),
    testimonials: [...(s.testimonials || [])]
      .filter((t) => t.published)
      .sort((a, b) => a.order - b.order),
    resume: s.resume,
    settings: s.settings,
  });
}

export function getProfile(_req, res) {
  res.json(portfolioStore.getState().profile);
}

export function getProjects(req, res) {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const filtered = filterProjects(portfolioStore.getState().projects, {
    category,
    search,
    publishedOnly: true,
  });
  const { items, pagination } = paginateArray(filtered, req.query);
  res.json({ projects: items, total: filtered.length, pagination });
}

export async function getProjectBySlug(req, res) {
  const slug = sanitizePlainText(req.params.slug, 100);
  const project = portfolioStore.getState().projects.find((p) => p.slug === slug && p.published);
  if (!project) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  project.views = (project.views || 0) + 1;
  await portfolioStore.recordAnalyticsEvent('project_view', `/projects/${slug}`, 'Direct', project.id);
  res.json(project);
}

export function getSkills(req, res) {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const filtered = filterSkills(portfolioStore.getState().skills, { category, search });
  const { items, pagination } = paginateArray(filtered, req.query);
  res.json({ skills: items, total: filtered.length, pagination });
}

export function getSkillCategories(_req, res) {
  const categories = [...(portfolioStore.getState().skillCategories || [])].sort((a, b) => a.order - b.order);
  res.json({ skillCategories: categories, total: categories.length });
}

export function getEducation(_req, res) {
  res.json({ education: [...portfolioStore.getState().education].sort((a, b) => a.order - b.order) });
}

export function getTraining(_req, res) {
  res.json({ training: [...portfolioStore.getState().training].sort((a, b) => a.order - b.order) });
}

export function getExperience(_req, res) {
  res.json({ experience: [...portfolioStore.getState().experience].sort((a, b) => a.order - b.order) });
}

export function getAchievements(_req, res) {
  res.json({ achievements: [...portfolioStore.getState().achievements].sort((a, b) => a.order - b.order) });
}

export function getTestimonials(_req, res) {
  const published = [...(portfolioStore.getState().testimonials || [])]
    .filter((t) => t.published)
    .sort((a, b) => a.order - b.order);
  res.json({ testimonials: published, total: published.length });
}

export function getSettings(_req, res) {
  res.json(portfolioStore.getState().settings);
}

export function getResume(_req, res) {
  res.json(portfolioStore.getState().resume);
}

export async function trackResumeDownload(_req, res) {
  const s = portfolioStore.getState();
  s.resume.downloads = (s.resume.downloads || 0) + 1;
  await portfolioStore.recordAnalyticsEvent('resume_download', '/resume', 'Direct');
  res.json({ downloads: s.resume.downloads, fileUrl: s.resume.fileUrl, fileName: s.resume.fileName });
}

export async function getGitHub(_req, res) {
  const username = portfolioStore.getState().profile.githubUsername || 'Onkarbirangal';
  const data = await fetchGitHubData(username);
  res.json(data);
}

export async function trackVisit(req, res) {
  const body = req.body || {};
  const pathValue = sanitizePlainText(body.path, 120) || '/';
  const referrer = sanitizePlainText(body.referrer, 120);
  let source = 'Direct';
  if (referrer) {
    try {
      const host = new URL(referrer).hostname.replace(/^www\./, '');
      if (host && host !== 'localhost') source = host;
    } catch {
      source = 'Direct';
    }
  }
  await portfolioStore.recordAnalyticsEvent('visit', pathValue, source);
  res.status(201).json({ recorded: true });
}

export async function submitContact(req, res) {
  const validation = validateContactInput(req.body || {});
  if (!validation.valid || !validation.sanitized) {
    res.status(400).json({ error: 'Please fix the highlighted form fields.', errors: validation.errors });
    return;
  }

  const s = portfolioStore.getState();
  const duplicateWindowMs = 10 * 60 * 1000;
  const nowMs = Date.now();
  const isDuplicate = s.messages.some((existing) => {
    const createdMs = Date.parse(existing.createdAt || '');
    if (!Number.isFinite(createdMs) || nowMs - createdMs > duplicateWindowMs) return false;
    return (
      existing.email?.toLowerCase() === validation.sanitized.email.toLowerCase() &&
      existing.subject?.trim().toLowerCase() === validation.sanitized.subject.trim().toLowerCase() &&
      existing.message?.trim() === validation.sanitized.message.trim()
    );
  });
  if (isDuplicate) {
    res.status(409).json({
      error: 'This message was already submitted recently. Please wait a few minutes before resending.',
    });
    return;
  }

  const newMessage = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    ...validation.sanitized,
    status: 'unread',
    createdAt: new Date().toISOString(),
  };

  s.messages.unshift(newMessage);
  portfolioStore.logActivity('Received', 'Contact Message', `${newMessage.fullName} — ${newMessage.subject}`);
  await portfolioStore.recordAnalyticsEvent('contact_submission', '/contact', 'Direct', newMessage.id);

  const emailResult = await sendContactNotification(newMessage, s.profile.email);
  if (emailResult.sent) {
    portfolioStore.logActivity('Notified', 'Email Alert', `Sent SMTP notification for ${newMessage.id}`);
    await portfolioStore.save();
  }

  res.status(201).json({
    success: true,
    message: 'Thank you! Your message has been delivered and saved.',
    id: newMessage.id,
    emailNotified: emailResult.sent,
  });
}
