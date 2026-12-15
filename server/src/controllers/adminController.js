import crypto from 'crypto';
import { isSmtpConfigured } from '../services/emailService.js';
import { getMediaStorageStatus, persistUploadedFile, removeStoredFile } from '../services/mediaService.js';
import { portfolioStore } from '../services/store.js';
import { sanitizeAiConfig } from '../validators/aiValidation.js';
import {
  sanitizePlainText,
  sanitizeSafeUrl,
  sanitizeStringArray,
  slugify,
} from '../validators/validation.js';
import { buildPublicAiStatus } from './aiController.js';

export function getAdminStats(_req, res) {
  res.json(portfolioStore.getAdminStats());
}

export function getAdminOverview(_req, res) {
  const s = portfolioStore.getState();
  res.json({
    stats: portfolioStore.getAdminStats(),
    profile: s.profile,
    projects: [...s.projects].sort((a, b) => a.order - b.order),
    skills: [...s.skills].sort((a, b) => a.order - b.order),
    skillCategories: [...(s.skillCategories || [])].sort((a, b) => a.order - b.order),
    education: [...s.education].sort((a, b) => a.order - b.order),
    training: [...s.training].sort((a, b) => a.order - b.order),
    experience: [...s.experience].sort((a, b) => a.order - b.order),
    achievements: [...s.achievements].sort((a, b) => a.order - b.order),
    testimonials: [...(s.testimonials || [])].sort((a, b) => a.order - b.order),
    messages: s.messages,
    resume: s.resume,
    media: s.media,
    settings: s.settings,
    activityLogs: s.activityLogs.slice(0, 100),
    aiUsageLogs: (s.aiUsageLogs || []).slice(0, 60),
    aiStatus: buildPublicAiStatus(),
  });
}

export function getAdminSystemStatus(_req, res) {
  const s = portfolioStore.getState();
  const dbStatus = portfolioStore.getDatabaseStatus();
  res.json({
    status: 'ok',
    storageMode: portfolioStore.getStorageMode(),
    database: {
      status: dbStatus.status,
      name: dbStatus.name,
      available: dbStatus.available,
    },
    mediaStorage: getMediaStorageStatus(),
    nodeEnv: process.env.NODE_ENV || 'development',
    emailNotificationsConfigured: isSmtpConfigured(),
    aiStatus: buildPublicAiStatus(),
    counts: {
      projects: s.projects.length,
      skills: s.skills.length,
      skillCategories: (s.skillCategories || []).length,
      education: s.education.length,
      training: s.training.length,
      experience: s.experience.length,
      achievements: s.achievements.length,
      testimonials: (s.testimonials || []).length,
      messages: s.messages.length,
      media: s.media.length,
      analyticsEvents: s.analytics.length,
      activityLogs: s.activityLogs.length,
      aiUsageLogs: (s.aiUsageLogs || []).length,
    },
    timestamp: new Date().toISOString(),
  });
}

export async function updateProfile(req, res) {
  const body = req.body || {};
  const s = portfolioStore.getState();
  const current = s.profile;

  s.profile = {
    ...current,
    fullName: sanitizePlainText(body.fullName, 120) || current.fullName,
    shortName: sanitizePlainText(body.shortName, 16) || current.shortName,
    professionalTitle: sanitizePlainText(body.professionalTitle, 160) || current.professionalTitle,
    animatedRoles:
      sanitizeStringArray(body.animatedRoles, 10, 60).length > 0
        ? sanitizeStringArray(body.animatedRoles, 10, 60)
        : current.animatedRoles,
    tagline: sanitizePlainText(body.tagline, 240) || current.tagline,
    heroDescription: sanitizePlainText(body.heroDescription, 600) || current.heroDescription,
    aboutIntro: sanitizePlainText(body.aboutIntro, 1500) || current.aboutIntro,
    technicalInterests:
      body.technicalInterests !== undefined
        ? sanitizePlainText(body.technicalInterests, 800)
        : current.technicalInterests,
    developmentPhilosophy:
      body.developmentPhilosophy !== undefined
        ? sanitizePlainText(body.developmentPhilosophy, 800)
        : current.developmentPhilosophy,
    careerGoals:
      body.careerGoals !== undefined ? sanitizePlainText(body.careerGoals, 800) : current.careerGoals,
    location: sanitizePlainText(body.location, 120) || current.location,
    phone: sanitizePlainText(body.phone, 40) || current.phone,
    email: sanitizePlainText(body.email, 160) || current.email,
    linkedinUrl: sanitizeSafeUrl(body.linkedinUrl) || current.linkedinUrl,
    githubUrl: sanitizeSafeUrl(body.githubUrl) || current.githubUrl,
    githubUsername: sanitizePlainText(body.githubUsername, 60) || current.githubUsername,
    avatarUrl: body.avatarUrl === '' ? '' : sanitizeSafeUrl(body.avatarUrl) || current.avatarUrl,
    showAvailability:
      body.showAvailability !== undefined ? Boolean(body.showAvailability) : current.showAvailability,
    availabilityText: sanitizePlainText(body.availabilityText, 120) || current.availabilityText,
    updatedAt: new Date().toISOString(),
  };

  portfolioStore.logActivity('Updated', 'Profile', `Updated profile details for ${s.profile.fullName}`);
  await portfolioStore.save();
  res.json(s.profile);
}

// Projects CRUD
export function getAdminProjects(_req, res) {
  res.json({ projects: [...portfolioStore.getState().projects].sort((a, b) => a.order - b.order) });
}

export async function createProject(req, res) {
  const body = req.body || {};
  const name = sanitizePlainText(body.name, 140);
  const shortDescription = sanitizePlainText(body.shortDescription, 400);
  if (name.length < 2 || shortDescription.length < 5) {
    res.status(400).json({ error: 'Project name and short description are required.' });
    return;
  }

  const s = portfolioStore.getState();
  const baseSlug = slugify(sanitizePlainText(body.slug, 100) || name);
  let slug = baseSlug;
  let counter = 2;
  while (s.projects.some((p) => p.slug === slug)) {
    slug = `${baseSlug}-${counter++}`;
  }

  const now = new Date().toISOString();
  const newProject = {
    id: `proj-${crypto.randomUUID().slice(0, 8)}`,
    slug,
    name,
    shortDescription,
    detailedDescription: sanitizePlainText(body.detailedDescription, 2500) || shortDescription,
    category: sanitizePlainText(body.category, 40) || 'Full Stack',
    status: ['Live', 'Completed', 'In Development'].includes(String(body.status))
      ? String(body.status)
      : 'Completed',
    technologies: sanitizeStringArray(body.technologies, 20, 40),
    features: sanitizeStringArray(body.features, 15, 200),
    challenges: sanitizePlainText(body.challenges, 1000),
    solutions: sanitizePlainText(body.solutions, 1000),
    liveUrl: sanitizeSafeUrl(body.liveUrl),
    githubUrl: sanitizeSafeUrl(body.githubUrl),
    thumbnailUrl: sanitizeSafeUrl(body.thumbnailUrl),
    screenshots: sanitizeStringArray(body.screenshots, 8, 300)
      .map((u) => sanitizeSafeUrl(u))
      .filter(Boolean),
    featured: Boolean(body.featured),
    published: body.published !== false,
    order: typeof body.order === 'number' ? body.order : s.projects.length + 1,
    views: 0,
    createdAt: now,
    updatedAt: now,
  };

  s.projects.push(newProject);
  portfolioStore.logActivity('Created', 'Project', newProject.name);
  await portfolioStore.save();
  res.status(201).json(newProject);
}

export async function updateProject(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  const idx = s.projects.findIndex((p) => p.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  const current = s.projects[idx];
  const body = req.body || {};

  const updated = {
    ...current,
    name: sanitizePlainText(body.name, 140) || current.name,
    shortDescription: sanitizePlainText(body.shortDescription, 400) || current.shortDescription,
    detailedDescription:
      body.detailedDescription !== undefined
        ? sanitizePlainText(body.detailedDescription, 2500)
        : current.detailedDescription,
    category: sanitizePlainText(body.category, 40) || current.category,
    status: ['Live', 'Completed', 'In Development'].includes(String(body.status))
      ? String(body.status)
      : current.status,
    technologies:
      body.technologies !== undefined ? sanitizeStringArray(body.technologies, 20, 40) : current.technologies,
    features: body.features !== undefined ? sanitizeStringArray(body.features, 15, 200) : current.features,
    challenges: body.challenges !== undefined ? sanitizePlainText(body.challenges, 1000) : current.challenges,
    solutions: body.solutions !== undefined ? sanitizePlainText(body.solutions, 1000) : current.solutions,
    liveUrl: body.liveUrl !== undefined ? sanitizeSafeUrl(body.liveUrl) : current.liveUrl,
    githubUrl: body.githubUrl !== undefined ? sanitizeSafeUrl(body.githubUrl) : current.githubUrl,
    thumbnailUrl: body.thumbnailUrl !== undefined ? sanitizeSafeUrl(body.thumbnailUrl) : current.thumbnailUrl,
    featured: body.featured !== undefined ? Boolean(body.featured) : current.featured,
    published: body.published !== undefined ? Boolean(body.published) : current.published,
    order: typeof body.order === 'number' ? body.order : current.order,
    updatedAt: new Date().toISOString(),
  };

  s.projects[idx] = updated;
  portfolioStore.logActivity('Updated', 'Project', updated.name);
  await portfolioStore.save();
  res.json(updated);
}

export async function deleteProject(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  const target = s.projects.find((p) => p.id === id);
  if (!target) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  s.projects = s.projects.filter((p) => p.id !== id);
  portfolioStore.logActivity('Deleted', 'Project', target.name);
  await portfolioStore.save();
  res.json({ deleted: true, id });
}

// Skills & Skill Categories CRUD
export async function createSkill(req, res) {
  const body = req.body || {};
  const name = sanitizePlainText(body.name, 80);
  if (!name) {
    res.status(400).json({ error: 'Skill name is required.' });
    return;
  }
  const s = portfolioStore.getState();
  const category = sanitizePlainText(body.category, 60) || 'Frontend';
  const skill = {
    id: `sk-${crypto.randomUUID().slice(0, 8)}`,
    name,
    category,
    description: sanitizePlainText(body.description, 240),
    level: sanitizePlainText(body.level, 40) || undefined,
    order: typeof body.order === 'number' ? body.order : s.skills.length + 1,
  };
  s.skills.push(skill);

  // Ensure skill category exists in skillcategories collection
  if (!Array.isArray(s.skillCategories)) s.skillCategories = [];
  if (!s.skillCategories.some((c) => c.name.toLowerCase() === category.toLowerCase())) {
    s.skillCategories.push({
      id: `cat-${slugify(category)}`,
      slug: slugify(category),
      name: category,
      description: `${category} technologies and capabilities`,
      order: s.skillCategories.length + 1,
    });
  }

  portfolioStore.logActivity('Created', 'Skill', `${skill.name} (${skill.category})`);
  await portfolioStore.save();
  res.status(201).json(skill);
}

export async function updateSkill(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  const idx = s.skills.findIndex((item) => item.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Skill not found.' });
    return;
  }
  const current = s.skills[idx];
  const body = req.body || {};
  s.skills[idx] = {
    ...current,
    name: sanitizePlainText(body.name, 80) || current.name,
    category: sanitizePlainText(body.category, 60) || current.category,
    description: body.description !== undefined ? sanitizePlainText(body.description, 240) : current.description,
    level: body.level !== undefined ? sanitizePlainText(body.level, 40) || undefined : current.level,
    order: typeof body.order === 'number' ? body.order : current.order,
  };
  portfolioStore.logActivity('Updated', 'Skill', s.skills[idx].name);
  await portfolioStore.save();
  res.json(s.skills[idx]);
}

export async function reorderSkills(req, res) {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds.map(String) : [];
  if (orderedIds.length === 0) {
    res.status(400).json({ error: 'orderedIds array is required.' });
    return;
  }
  const s = portfolioStore.getState();
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  const existingSorted = [...s.skills].sort((a, b) => a.order - b.order);
  let tailOrder = orderedIds.length + 1;
  s.skills = existingSorted
    .map((item) =>
      orderMap.has(item.id)
        ? { ...item, order: orderMap.get(item.id) }
        : { ...item, order: tailOrder++ }
    )
    .sort((a, b) => a.order - b.order);
  portfolioStore.logActivity('Reordered', 'Skills', `Updated order for ${orderedIds.length} skills`);
  await portfolioStore.save();
  res.json({ skills: s.skills });
}

export async function deleteSkill(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  const target = s.skills.find((item) => item.id === id);
  if (!target) {
    res.status(404).json({ error: 'Skill not found.' });
    return;
  }
  s.skills = s.skills.filter((item) => item.id !== id);
  portfolioStore.logActivity('Deleted', 'Skill', target.name);
  await portfolioStore.save();
  res.json({ deleted: true, id });
}

export function getAdminSkillCategories(_req, res) {
  const categories = [...(portfolioStore.getState().skillCategories || [])].sort(
    (a, b) => a.order - b.order
  );
  res.json({ skillCategories: categories });
}

export async function createSkillCategory(req, res) {
  const body = req.body || {};
  const name = sanitizePlainText(body.name, 60);
  if (!name) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }
  const s = portfolioStore.getState();
  if (!Array.isArray(s.skillCategories)) s.skillCategories = [];
  if (s.skillCategories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    res.status(409).json({ error: 'Skill category already exists.' });
    return;
  }
  const item = {
    id: `cat-${crypto.randomUUID().slice(0, 8)}`,
    slug: slugify(name),
    name,
    description: sanitizePlainText(body.description, 240),
    order: typeof body.order === 'number' ? body.order : s.skillCategories.length + 1,
  };
  s.skillCategories.push(item);
  portfolioStore.logActivity('Created', 'Skill Category', item.name);
  await portfolioStore.save();
  res.status(201).json(item);
}

export async function updateSkillCategory(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  if (!Array.isArray(s.skillCategories)) s.skillCategories = [];
  const idx = s.skillCategories.findIndex((c) => c.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Skill category not found.' });
    return;
  }
  const current = s.skillCategories[idx];
  const body = req.body || {};
  const nextName = sanitizePlainText(body.name, 60) || current.name;
  s.skillCategories[idx] = {
    ...current,
    name: nextName,
    slug: slugify(nextName),
    description: body.description !== undefined ? sanitizePlainText(body.description, 240) : current.description,
    order: typeof body.order === 'number' ? body.order : current.order,
  };
  portfolioStore.logActivity('Updated', 'Skill Category', nextName);
  await portfolioStore.save();
  res.json(s.skillCategories[idx]);
}

export async function deleteSkillCategory(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  if (!Array.isArray(s.skillCategories)) s.skillCategories = [];
  s.skillCategories = s.skillCategories.filter((c) => c.id !== id);
  portfolioStore.logActivity('Deleted', 'Skill Category', id);
  await portfolioStore.save();
  res.json({ deleted: true, id });
}

// Education CRUD
export async function createEducation(req, res) {
  const body = req.body || {};
  const degree = sanitizePlainText(body.degree, 140);
  const institution = sanitizePlainText(body.institution, 160);
  if (!degree || !institution) {
    res.status(400).json({ error: 'Degree and institution are required.' });
    return;
  }
  const s = portfolioStore.getState();
  const item = {
    id: `edu-${crypto.randomUUID().slice(0, 8)}`,
    degree,
    institution,
    period: sanitizePlainText(body.period, 60) || 'Current',
    score: sanitizePlainText(body.score, 60),
    grade: sanitizePlainText(body.grade, 40) || undefined,
    status: body.status === 'In Progress' ? 'In Progress' : 'Completed',
    description: sanitizePlainText(body.description, 400),
    order: typeof body.order === 'number' ? body.order : s.education.length + 1,
  };
  s.education.push(item);
  portfolioStore.logActivity('Created', 'Education', item.degree);
  await portfolioStore.save();
  res.status(201).json(item);
}

export async function updateEducation(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  const idx = s.education.findIndex((item) => item.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Education record not found.' });
    return;
  }
  const current = s.education[idx];
  const body = req.body || {};
  s.education[idx] = {
    ...current,
    degree: sanitizePlainText(body.degree, 140) || current.degree,
    institution: sanitizePlainText(body.institution, 160) || current.institution,
    period: sanitizePlainText(body.period, 60) || current.period,
    score: body.score !== undefined ? sanitizePlainText(body.score, 60) : current.score,
    grade: body.grade !== undefined ? sanitizePlainText(body.grade, 40) || undefined : current.grade,
    status:
      body.status === 'In Progress'
        ? 'In Progress'
        : body.status === 'Completed'
          ? 'Completed'
          : current.status,
    description: body.description !== undefined ? sanitizePlainText(body.description, 400) : current.description,
    order: typeof body.order === 'number' ? body.order : current.order,
  };
  portfolioStore.logActivity('Updated', 'Education', s.education[idx].degree);
  await portfolioStore.save();
  res.json(s.education[idx]);
}

export async function deleteEducation(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  s.education = s.education.filter((item) => item.id !== id);
  portfolioStore.logActivity('Deleted', 'Education', id);
  await portfolioStore.save();
  res.json({ deleted: true, id });
}

// Training CRUD
export async function createTraining(req, res) {
  const body = req.body || {};
  const program = sanitizePlainText(body.program, 140);
  const organization = sanitizePlainText(body.organization, 140);
  if (!program || !organization) {
    res.status(400).json({ error: 'Program and organization are required.' });
    return;
  }
  const s = portfolioStore.getState();
  const item = {
    id: `trn-${crypto.randomUUID().slice(0, 8)}`,
    program,
    organization,
    location: sanitizePlainText(body.location, 120),
    period: sanitizePlainText(body.period, 60),
    status: sanitizePlainText(body.status, 60) || 'Completed Training',
    topics: sanitizeStringArray(body.topics, 15, 80),
    description: sanitizePlainText(body.description, 500),
    order: s.training.length + 1,
  };
  s.training.push(item);
  portfolioStore.logActivity('Created', 'Training', item.program);
  await portfolioStore.save();
  res.status(201).json(item);
}

export async function updateTraining(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  const idx = s.training.findIndex((item) => item.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Training record not found.' });
    return;
  }
  const current = s.training[idx];
  const body = req.body || {};
  s.training[idx] = {
    ...current,
    program: sanitizePlainText(body.program, 140) || current.program,
    organization: sanitizePlainText(body.organization, 140) || current.organization,
    location: body.location !== undefined ? sanitizePlainText(body.location, 120) : current.location,
    period: body.period !== undefined ? sanitizePlainText(body.period, 60) : current.period,
    status: body.status !== undefined ? sanitizePlainText(body.status, 60) : current.status,
    topics: body.topics !== undefined ? sanitizeStringArray(body.topics, 15, 80) : current.topics,
    description: body.description !== undefined ? sanitizePlainText(body.description, 500) : current.description,
  };
  portfolioStore.logActivity('Updated', 'Training', s.training[idx].program);
  await portfolioStore.save();
  res.json(s.training[idx]);
}

export async function deleteTraining(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  s.training = s.training.filter((item) => item.id !== id);
  portfolioStore.logActivity('Deleted', 'Training', id);
  await portfolioStore.save();
  res.json({ deleted: true, id });
}

// Experience CRUD
export async function createExperience(req, res) {
  const body = req.body || {};
  const title = sanitizePlainText(body.title, 140);
  if (!title) {
    res.status(400).json({ error: 'Title is required.' });
    return;
  }
  const s = portfolioStore.getState();
  const item = {
    id: `exp-${crypto.randomUUID().slice(0, 8)}`,
    title,
    context: sanitizePlainText(body.context, 120),
    period: sanitizePlainText(body.period, 60),
    type: sanitizePlainText(body.type, 40) || 'Learning Journey',
    summary: sanitizePlainText(body.summary, 500),
    highlights: sanitizeStringArray(body.highlights, 10, 160),
    order: s.experience.length + 1,
  };
  s.experience.push(item);
  portfolioStore.logActivity('Created', 'Journey', item.title);
  await portfolioStore.save();
  res.status(201).json(item);
}

export async function updateExperience(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  const idx = s.experience.findIndex((item) => item.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Record not found.' });
    return;
  }
  const current = s.experience[idx];
  const body = req.body || {};
  s.experience[idx] = {
    ...current,
    title: sanitizePlainText(body.title, 140) || current.title,
    context: body.context !== undefined ? sanitizePlainText(body.context, 120) : current.context,
    period: body.period !== undefined ? sanitizePlainText(body.period, 60) : current.period,
    summary: body.summary !== undefined ? sanitizePlainText(body.summary, 500) : current.summary,
    highlights:
      body.highlights !== undefined ? sanitizeStringArray(body.highlights, 10, 160) : current.highlights,
  };
  portfolioStore.logActivity('Updated', 'Journey', s.experience[idx].title);
  await portfolioStore.save();
  res.json(s.experience[idx]);
}

export async function deleteExperience(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  s.experience = s.experience.filter((item) => item.id !== id);
  portfolioStore.logActivity('Deleted', 'Journey', id);
  await portfolioStore.save();
  res.json({ deleted: true, id });
}

// Achievements CRUD
export async function createAchievement(req, res) {
  const body = req.body || {};
  const title = sanitizePlainText(body.title, 160);
  if (!title) {
    res.status(400).json({ error: 'Achievement title is required.' });
    return;
  }
  const s = portfolioStore.getState();
  const item = {
    id: `ach-${crypto.randomUUID().slice(0, 8)}`,
    title,
    category: sanitizePlainText(body.category, 60) || 'Engineering',
    description: sanitizePlainText(body.description, 400),
    order: s.achievements.length + 1,
  };
  s.achievements.push(item);
  portfolioStore.logActivity('Created', 'Achievement', item.title);
  await portfolioStore.save();
  res.status(201).json(item);
}

export async function deleteAchievement(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  s.achievements = s.achievements.filter((item) => item.id !== id);
  portfolioStore.logActivity('Deleted', 'Achievement', id);
  await portfolioStore.save();
  res.json({ deleted: true, id });
}

// Testimonials CRUD (starts empty — admin adds real verified testimonials only)
export function getAdminTestimonials(_req, res) {
  const list = [...(portfolioStore.getState().testimonials || [])].sort((a, b) => a.order - b.order);
  res.json({ testimonials: list, total: list.length });
}

export async function createTestimonial(req, res) {
  const body = req.body || {};
  const authorName = sanitizePlainText(body.authorName, 120);
  const quote = sanitizePlainText(body.quote, 1200);
  if (authorName.length < 2 || quote.length < 10) {
    res.status(400).json({ error: 'Author name and testimonial quote (min 10 chars) are required.' });
    return;
  }
  const s = portfolioStore.getState();
  if (!Array.isArray(s.testimonials)) s.testimonials = [];
  const ratingNum = Number(body.rating);
  const item = {
    id: `test-${crypto.randomUUID().slice(0, 8)}`,
    authorName,
    authorRole: sanitizePlainText(body.authorRole, 120),
    organization: sanitizePlainText(body.organization, 120),
    quote,
    rating: Number.isFinite(ratingNum) ? Math.min(5, Math.max(1, Math.round(ratingNum))) : 5,
    avatarUrl: sanitizeSafeUrl(body.avatarUrl),
    published: Boolean(body.published),
    order: typeof body.order === 'number' ? body.order : s.testimonials.length + 1,
    createdAt: new Date().toISOString(),
  };
  s.testimonials.push(item);
  portfolioStore.logActivity('Created', 'Testimonial', item.authorName);
  await portfolioStore.save();
  res.status(201).json(item);
}

export async function updateTestimonial(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  if (!Array.isArray(s.testimonials)) s.testimonials = [];
  const idx = s.testimonials.findIndex((t) => t.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Testimonial not found.' });
    return;
  }
  const current = s.testimonials[idx];
  const body = req.body || {};
  const ratingNum = body.rating !== undefined ? Number(body.rating) : current.rating;
  s.testimonials[idx] = {
    ...current,
    authorName: sanitizePlainText(body.authorName, 120) || current.authorName,
    authorRole: body.authorRole !== undefined ? sanitizePlainText(body.authorRole, 120) : current.authorRole,
    organization:
      body.organization !== undefined ? sanitizePlainText(body.organization, 120) : current.organization,
    quote: sanitizePlainText(body.quote, 1200) || current.quote,
    rating: Number.isFinite(ratingNum) ? Math.min(5, Math.max(1, Math.round(ratingNum))) : current.rating,
    avatarUrl: body.avatarUrl !== undefined ? sanitizeSafeUrl(body.avatarUrl) : current.avatarUrl,
    published: body.published !== undefined ? Boolean(body.published) : current.published,
    order: typeof body.order === 'number' ? body.order : current.order,
  };
  portfolioStore.logActivity('Updated', 'Testimonial', s.testimonials[idx].authorName);
  await portfolioStore.save();
  res.json(s.testimonials[idx]);
}

export async function deleteTestimonial(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  if (!Array.isArray(s.testimonials)) s.testimonials = [];
  s.testimonials = s.testimonials.filter((t) => t.id !== id);
  portfolioStore.logActivity('Deleted', 'Testimonial', id);
  await portfolioStore.save();
  res.json({ deleted: true, id });
}

// Messages (supports search `q`, `status` filter, and pagination)
export function getMessages(req, res) {
  let list = [...portfolioStore.getState().messages];
  const q = typeof req.query?.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const status = typeof req.query?.status === 'string' ? req.query.status.trim().toLowerCase() : '';

  if (status && ['unread', 'read', 'replied', 'archived'].includes(status)) {
    list = list.filter((m) => m.status === status);
  }
  if (q) {
    list = list.filter(
      (m) =>
        m.fullName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
    );
  }

  const total = list.length;
  const page = Math.max(1, Number.parseInt(String(req.query?.page || '1'), 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(String(req.query?.limit || '50'), 10) || 50));
  const paged = list.slice((page - 1) * limit, page * limit);

  res.json({
    messages: paged,
    total,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}

export async function updateMessageStatus(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const body = req.body || {};
  const status = String(body.status);
  if (!['unread', 'read', 'replied', 'archived'].includes(status)) {
    res.status(400).json({ error: 'Invalid status value.' });
    return;
  }
  const s = portfolioStore.getState();
  const msg = s.messages.find((m) => m.id === id);
  if (!msg) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  msg.status = status;
  portfolioStore.logActivity('Updated', 'Message', `Marked "${msg.subject}" as ${status}`);
  await portfolioStore.save();
  res.json(msg);
}

export async function deleteMessage(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  s.messages = s.messages.filter((m) => m.id !== id);
  portfolioStore.logActivity('Deleted', 'Message', id);
  await portfolioStore.save();
  res.json({ deleted: true, id });
}

// Resume & Media (Cloudinary persistent storage + local dev fallback)
export async function updateResume(req, res) {
  const body = req.body || {};
  const s = portfolioStore.getState();
  s.resume = {
    ...s.resume,
    fileName: sanitizePlainText(body.fileName, 140) || s.resume.fileName,
    fileUrl: body.fileUrl !== undefined ? sanitizeSafeUrl(body.fileUrl) : s.resume.fileUrl,
    version: sanitizePlainText(body.version, 40) || s.resume.version,
    summary: body.summary !== undefined ? sanitizePlainText(body.summary, 600) : s.resume.summary,
    updatedAt: new Date().toISOString(),
  };
  portfolioStore.logActivity('Updated', 'Resume', `Version ${s.resume.version}`);
  await portfolioStore.save();
  res.json(s.resume);
}

export async function deleteResume(_req, res) {
  const s = portfolioStore.getState();
  const currentUrl = s.resume?.fileUrl || '';
  if (currentUrl) {
    const matchingMedia = s.media.find((m) => m.url === currentUrl && m.category === 'resume');
    if (matchingMedia) {
      await removeStoredFile(matchingMedia);
      s.media = s.media.filter((m) => m.id !== matchingMedia.id);
    }
  }
  s.resume = {
    ...s.resume,
    fileName: 'No Resume Uploaded',
    fileUrl: '',
    updatedAt: new Date().toISOString(),
  };
  portfolioStore.logActivity('Deleted', 'Resume', 'Cleared active resume PDF asset');
  await portfolioStore.save();
  res.json({ deleted: true, resume: s.resume });
}

export async function uploadMedia(req, res) {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'No valid file provided.' });
    return;
  }

  try {
    const { mediaItem, storageNotice } = await persistUploadedFile(file, req.body?.category);
    const s = portfolioStore.getState();
    s.media.unshift(mediaItem);

    if (mediaItem.category === 'resume' && file.mimetype === 'application/pdf') {
      s.resume.fileName = mediaItem.originalName;
      s.resume.fileUrl = mediaItem.url;
      s.resume.updatedAt = new Date().toISOString();
    }

    portfolioStore.logActivity('Uploaded', 'Media', `${mediaItem.originalName} (${mediaItem.storageProvider})`);
    await portfolioStore.save();
    res.status(201).json({ ...mediaItem, storageNotice });
  } catch (err) {
    const status = err?.statusCode || 500;
    res.status(status).json({
      error: err instanceof Error ? err.message : 'File upload failed.',
    });
  }
}

export async function deleteMedia(req, res) {
  const id = sanitizePlainText(req.params.id, 60);
  const s = portfolioStore.getState();
  const target = s.media.find((m) => m.id === id);
  if (!target) {
    res.status(404).json({ error: 'Media asset not found.' });
    return;
  }

  await removeStoredFile(target);
  s.media = s.media.filter((m) => m.id !== id);
  portfolioStore.logActivity('Deleted', 'Media', target.originalName);
  await portfolioStore.save();
  res.json({ deleted: true, id });
}

export async function updateSettings(req, res) {
  const body = req.body || {};
  const s = portfolioStore.getState();
  s.settings = {
    ...s.settings,
    siteTitle: sanitizePlainText(body.siteTitle, 140) || s.settings.siteTitle,
    metaDescription: sanitizePlainText(body.metaDescription, 300) || s.settings.metaDescription,
    seoKeywords: body.seoKeywords !== undefined ? sanitizePlainText(body.seoKeywords, 400) : s.settings.seoKeywords,
    brandMark: sanitizePlainText(body.brandMark, 16) || s.settings.brandMark,
    defaultTheme:
      body.defaultTheme === 'light'
        ? 'light'
        : body.defaultTheme === 'dark'
          ? 'dark'
          : s.settings.defaultTheme,
    enableAnimations:
      body.enableAnimations !== undefined ? Boolean(body.enableAnimations) : s.settings.enableAnimations,
    footerTagline: sanitizePlainText(body.footerTagline, 180) || s.settings.footerTagline,
    maintenanceMode:
      body.maintenanceMode !== undefined ? Boolean(body.maintenanceMode) : s.settings.maintenanceMode,
    aiConfig:
      body.aiConfig !== undefined ? sanitizeAiConfig(body.aiConfig, s.settings.aiConfig) : s.settings.aiConfig,
    updatedAt: new Date().toISOString(),
  };
  portfolioStore.logActivity('Updated', 'Site & AI Settings', s.settings.siteTitle);
  await portfolioStore.save();
  res.json(s.settings);
}

export function exportBackup(_req, res) {
  const s = portfolioStore.getState();
  const { admin: _ignored, ...safeExport } = s;
  res.setHeader('Content-Disposition', 'attachment; filename="onkar-portfolio-backup.json"');
  res.json(safeExport);
}
