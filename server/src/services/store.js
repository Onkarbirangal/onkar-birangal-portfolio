import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createInitialSeedState } from '../data/seedData.js';
import {
  connectDatabase,
  getDatabaseHealthSummary,
  getDatabaseName,
  getLastMongoError,
  isExplicitMongoConfigured,
  isMongoConnected,
} from '../config/database.js';
import {
  AchievementModel,
  ActivityLogModel,
  AdminModel,
  AiUsageLogModel,
  AnalyticsModel,
  ContactMessageModel,
  EducationModel,
  ExperienceModel,
  MediaModel,
  PortfolioStateModel,
  ProfileModel,
  ProjectModel,
  ResumeModel,
  SiteSettingsModel,
  SkillCategoryModel,
  SkillModel,
  TestimonialModel,
  TrainingModel,
} from '../models/mongooseSchemas.js';
import { slugify } from '../validators/validation.js';

const __storeDir = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATA_DIR = path.resolve(__storeDir, '../../../data');
const STATE_KEY = 'onkar_portfolio_primary';

function resolveLocalDataFile() {
  const override = process.env.PORTFOLIO_DATA_FILE?.trim();
  if (override) {
    return path.resolve(override);
  }
  return path.join(DEFAULT_DATA_DIR, 'portfolio.json');
}

export function deriveSkillCategoriesFromSkills(skills = []) {
  const seen = new Map();
  let order = 1;
  for (const s of skills) {
    const name = s.category || 'Other';
    if (!seen.has(name)) {
      seen.set(name, {
        id: `cat-${slugify(name)}`,
        slug: slugify(name),
        name,
        description: `${name} technologies and capabilities`,
        order: order++,
      });
    }
  }
  return Array.from(seen.values());
}

function stripMongoMeta(doc) {
  if (!doc || typeof doc !== 'object') return doc;
  const { _id, __v, key, ...rest } = doc;
  if (rest.createdAt instanceof Date) rest.createdAt = rest.createdAt.toISOString();
  if (rest.updatedAt instanceof Date) rest.updatedAt = rest.updatedAt.toISOString();
  return rest;
}

async function syncCollectionById(Model, items) {
  const list = Array.isArray(items) ? items : [];
  const keepIds = list.map((item) => item.id).filter(Boolean);
  if (keepIds.length > 0) {
    await Model.deleteMany({ id: { $nin: keepIds } });
    const ops = list
      .filter((item) => Boolean(item.id))
      .map((item) => ({
        updateOne: {
          filter: { id: item.id },
          update: { $set: item },
          upsert: true,
        },
      }));
    if (ops.length > 0) {
      await Model.bulkWrite(ops, { ordered: false });
    }
  } else {
    await Model.deleteMany({});
  }
}

class PortfolioStore {
  constructor() {
    this.state = this.withExtendedCollections(createInitialSeedState());
    this.storageMode = 'local-json';
    this.initialized = false;
    this.initPromise = null;
    this.connectionError = null;
  }

  withExtendedCollections(rawState) {
    const skillCategories =
      Array.isArray(rawState.skillCategories) && rawState.skillCategories.length > 0
        ? rawState.skillCategories
        : deriveSkillCategoriesFromSkills(rawState.skills);
    // Never seed fake testimonials, fake contact messages, or fake visitor analytics
    const testimonials = Array.isArray(rawState.testimonials) ? rawState.testimonials : [];
    return {
      ...rawState,
      skillCategories,
      testimonials,
    };
  }

  // Test helper: allows isolated test runs without touching real portfolio data
  resetForTests() {
    this.state = this.withExtendedCollections(createInitialSeedState());
    this.storageMode = 'local-json';
    this.initialized = false;
    this.initPromise = null;
    this.connectionError = null;
  }

  getStorageMode() {
    return this.storageMode;
  }

  getDatabaseStatus() {
    const base = getDatabaseHealthSummary();
    const connected = this.storageMode === 'mongodb' && isMongoConnected();
    return {
      status: connected ? 'connected' : 'disconnected',
      name: getDatabaseName(),
      available: connected,
      mode: this.storageMode,
      provider: base.provider,
      ...(connected
        ? {}
        : {
            message:
              base.message ||
              'MongoDB is not connected. Verify MONGODB_URI, Atlas database user, and Network Access allowlist.',
          }),
    };
  }

  async hydrateFromMongoCollections() {
    const [
      adminDoc,
      profileDoc,
      projects,
      skills,
      skillCategories,
      education,
      training,
      experience,
      achievements,
      messages,
      resumeDoc,
      media,
      settingsDoc,
      analytics,
      activityLogs,
      testimonials,
      aiUsageLogs,
    ] = await Promise.all([
      AdminModel.findOne().lean(),
      ProfileModel.findOne({ key: 'primary' }).lean(),
      ProjectModel.find().sort({ order: 1 }).lean(),
      SkillModel.find().sort({ order: 1 }).lean(),
      SkillCategoryModel.find().sort({ order: 1 }).lean(),
      EducationModel.find().sort({ order: 1 }).lean(),
      TrainingModel.find().sort({ order: 1 }).lean(),
      ExperienceModel.find().sort({ order: 1 }).lean(),
      AchievementModel.find().sort({ order: 1 }).lean(),
      ContactMessageModel.find().sort({ createdAt: -1 }).lean(),
      ResumeModel.findOne({ key: 'primary' }).lean(),
      MediaModel.find().sort({ uploadedAt: -1 }).lean(),
      SiteSettingsModel.findOne({ key: 'primary' }).lean(),
      AnalyticsModel.find().sort({ timestamp: 1 }).lean(),
      ActivityLogModel.find().sort({ timestamp: -1 }).limit(100).lean(),
      TestimonialModel.find().sort({ order: 1 }).lean(),
      AiUsageLogModel.find().sort({ timestamp: -1 }).limit(500).lean(),
    ]);

    const hasStructuredData = Boolean(profileDoc || projects.length > 0 || skills.length > 0);
    if (!hasStructuredData) return null;

    return this.mergeWithDefaults({
      admin: adminDoc ? stripMongoMeta(adminDoc) : undefined,
      profile: profileDoc ? stripMongoMeta(profileDoc) : undefined,
      projects: projects.map(stripMongoMeta),
      skills: skills.map(stripMongoMeta),
      skillCategories: skillCategories.map(stripMongoMeta),
      education: education.map(stripMongoMeta),
      training: training.map(stripMongoMeta),
      experience: experience.map(stripMongoMeta),
      achievements: achievements.map(stripMongoMeta),
      messages: messages.map(stripMongoMeta),
      resume: resumeDoc ? stripMongoMeta(resumeDoc) : undefined,
      media: media.map(stripMongoMeta),
      settings: settingsDoc ? stripMongoMeta(settingsDoc) : undefined,
      analytics: analytics.map(stripMongoMeta),
      activityLogs: activityLogs.map(stripMongoMeta),
      testimonials: testimonials.map(stripMongoMeta),
      aiUsageLogs: aiUsageLogs.map(stripMongoMeta),
    });
  }

  async syncAllMongoCollections() {
    const s = this.state;
    const tasks = [
      ProfileModel.findOneAndUpdate({ key: 'primary' }, { ...s.profile, key: 'primary' }, { upsert: true }),
      ResumeModel.findOneAndUpdate({ key: 'primary' }, { ...s.resume, key: 'primary' }, { upsert: true }),
      SiteSettingsModel.findOneAndUpdate({ key: 'primary' }, { ...s.settings, key: 'primary' }, { upsert: true }),
      syncCollectionById(ProjectModel, s.projects),
      syncCollectionById(SkillModel, s.skills),
      syncCollectionById(SkillCategoryModel, s.skillCategories),
      syncCollectionById(EducationModel, s.education),
      syncCollectionById(TrainingModel, s.training),
      syncCollectionById(ExperienceModel, s.experience),
      syncCollectionById(AchievementModel, s.achievements),
      syncCollectionById(ContactMessageModel, s.messages),
      syncCollectionById(MediaModel, s.media),
      syncCollectionById(AnalyticsModel, s.analytics.slice(-5000)),
      syncCollectionById(ActivityLogModel, s.activityLogs.slice(0, 100)),
      syncCollectionById(TestimonialModel, s.testimonials || []),
      syncCollectionById(AiUsageLogModel, (s.aiUsageLogs || []).slice(0, 500)),
      PortfolioStateModel.findOneAndUpdate(
        { key: STATE_KEY },
        { key: STATE_KEY, payload: s },
        { upsert: true }
      ),
    ];

    // Only write admin document if a real password hash has been explicitly configured/claimed
    if (s.admin?.passwordHash) {
      tasks.push(
        AdminModel.findOneAndUpdate(
          { email: s.admin.email.toLowerCase() },
          {
            email: s.admin.email.toLowerCase(),
            passwordHash: s.admin.passwordHash,
            role: 'admin',
          },
          { upsert: true }
        )
      );
    }

    await Promise.all(tasks);
  }

  async init() {
    if (this.initialized && (this.storageMode !== 'mongodb' || isMongoConnected())) {
      return;
    }
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = this._performInit().finally(() => {
      this.initPromise = null;
    });
    return this.initPromise;
  }

  async _performInit() {
    const isTestRun = process.env.NODE_ENV === 'test' || Boolean(process.env.PORTFOLIO_DATA_FILE);
    const isProductionOrVercel = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';

    if (!isTestRun) {
      try {
        await connectDatabase({ timeoutMs: isProductionOrVercel ? 8000 : 2500 });
        const hydrated = await this.hydrateFromMongoCollections();
        if (hydrated) {
          this.state = hydrated;
        } else {
          const snapshot = await PortfolioStateModel.findOne({ key: STATE_KEY }).lean();
          if (snapshot?.payload) {
            this.state = this.mergeWithDefaults(snapshot.payload);
          } else {
            this.state = this.withExtendedCollections(createInitialSeedState());
          }
          await this.syncAllMongoCollections();
        }
        this.storageMode = 'mongodb';
        this.connectionError = null;
        this.initialized = true;
        console.log(`[DB] Connected to MongoDB database "${getDatabaseName()}" — all 16 core collections ready`);
        return;
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        this.connectionError = reason;
        console.error(`[DB] MongoDB connection failed for database "${getDatabaseName()}": ${reason}`);
        if (isProductionOrVercel || process.env.REQUIRE_MONGODB === 'true') {
          console.error(
            '[DB] Action required: Configure MONGODB_URI (MongoDB Atlas) and verify user credentials & IP allowlist.'
          );
        } else if (isExplicitMongoConfigured()) {
          console.warn(
            '[DB] MongoDB unavailable — falling back to local development file store (GET /api/health/database will accurately report disconnected).'
          );
        }
      }
    }

    if (process.env.VERCEL === '1') {
      this.storageMode = 'local-json';
      this.initialized = true;
      return;
    }

    const dataFile = resolveLocalDataFile();
    const dataDir = path.dirname(dataFile);

    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      if (fs.existsSync(dataFile)) {
        const raw = fs.readFileSync(dataFile, 'utf8');
        const parsed = JSON.parse(raw);
        this.state = this.mergeWithDefaults(parsed);
      } else {
        this.state = this.withExtendedCollections(createInitialSeedState());
        this.persistLocal();
      }
    } catch (err) {
      if (process.env.NODE_ENV !== 'test') {
        console.warn('[DB] Resetting corrupted local store to seed state:', err instanceof Error ? err.message : err);
      }
      this.state = this.withExtendedCollections(createInitialSeedState());
      this.persistLocal();
    }

    this.storageMode = 'local-json';
    this.initialized = true;
  }

  mergeWithDefaults(partial = {}) {
    const seed = this.withExtendedCollections(createInitialSeedState());
    const mergedSkills =
      Array.isArray(partial.skills) && partial.skills.length > 0 ? partial.skills : seed.skills;
    return {
      admin: { ...seed.admin, ...(partial.admin || {}) },
      profile: { ...seed.profile, ...(partial.profile || {}) },
      projects: Array.isArray(partial.projects) && partial.projects.length > 0 ? partial.projects : seed.projects,
      skills: mergedSkills,
      skillCategories:
        Array.isArray(partial.skillCategories) && partial.skillCategories.length > 0
          ? partial.skillCategories
          : deriveSkillCategoriesFromSkills(mergedSkills),
      education: Array.isArray(partial.education) && partial.education.length > 0 ? partial.education : seed.education,
      training: Array.isArray(partial.training) && partial.training.length > 0 ? partial.training : seed.training,
      experience: Array.isArray(partial.experience) && partial.experience.length > 0 ? partial.experience : seed.experience,
      achievements:
        Array.isArray(partial.achievements) && partial.achievements.length > 0
          ? partial.achievements
          : seed.achievements,
      messages: Array.isArray(partial.messages) ? partial.messages : [],
      resume: { ...seed.resume, ...(partial.resume || {}) },
      media: Array.isArray(partial.media) && partial.media.length > 0 ? partial.media : seed.media,
      settings: {
        ...seed.settings,
        ...(partial.settings || {}),
        aiConfig: {
          ...seed.settings.aiConfig,
          ...(partial.settings?.aiConfig || {}),
        },
      },
      analytics: Array.isArray(partial.analytics) ? partial.analytics : [],
      activityLogs: Array.isArray(partial.activityLogs) ? partial.activityLogs : [],
      testimonials: Array.isArray(partial.testimonials) ? partial.testimonials : [],
      aiUsageLogs: Array.isArray(partial.aiUsageLogs) ? partial.aiUsageLogs : [],
    };
  }

  getState() {
    return this.state;
  }

  persistLocal() {
    if (process.env.VERCEL === '1') return;
    const dataFile = resolveLocalDataFile();
    const dataDir = path.dirname(dataFile);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const tempFile = `${dataFile}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(this.state, null, 2), 'utf8');
    fs.renameSync(tempFile, dataFile);
  }

  async save() {
    if (this.storageMode === 'mongodb') {
      await this.syncAllMongoCollections();
      return;
    }
    this.persistLocal();
  }

  logActivity(action, entity, details) {
    this.state.activityLogs.unshift({
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      action,
      entity,
      details,
      timestamp: new Date().toISOString(),
    });
    if (this.state.activityLogs.length > 100) {
      this.state.activityLogs = this.state.activityLogs.slice(0, 100);
    }
  }

  async recordAnalyticsEvent(type, pathValue, source = 'Direct', targetId) {
    const now = new Date();
    const dateKey = now.toISOString().slice(0, 10);
    this.state.analytics.push({
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      type,
      path: String(pathValue || '/').slice(0, 160),
      targetId,
      source: String(source || 'Direct').slice(0, 60) || 'Direct',
      dateKey,
      timestamp: now.toISOString(),
    });
    if (this.state.analytics.length > 5000) {
      this.state.analytics = this.state.analytics.slice(-5000);
    }
    await this.save();
  }

  getTodayAiUsageCount() {
    const todayPrefix = new Date().toISOString().slice(0, 10);
    return (this.state.aiUsageLogs || []).filter((item) => item.timestamp.startsWith(todayPrefix)).length;
  }

  async recordAiUsage(entry) {
    if (!Array.isArray(this.state.aiUsageLogs)) {
      this.state.aiUsageLogs = [];
    }
    this.state.aiUsageLogs.unshift({
      id: `ai-${crypto.randomUUID().slice(0, 8)}`,
      ...entry,
      summary: entry.summary ? entry.summary.slice(0, 140) : undefined,
      timestamp: new Date().toISOString(),
    });
    if (this.state.aiUsageLogs.length > 500) {
      this.state.aiUsageLogs = this.state.aiUsageLogs.slice(0, 500);
    }
    await this.save();
  }

  getAdminStats() {
    const s = this.state;
    const totalProjects = s.projects.length;
    const publishedProjects = s.projects.filter((p) => p.published).length;
    const draftProjects = totalProjects - publishedProjects;
    const totalSkills = s.skills.length;
    const totalMessages = s.messages.length;
    const unreadMessages = s.messages.filter((m) => m.status === 'unread').length;

    const websiteVisits = s.analytics.filter((e) => e.type === 'visit').length;
    const projectViewsFromEvents = s.analytics.filter((e) => e.type === 'project_view').length;
    const projectViewsSum = s.projects.reduce((acc, p) => acc + (p.views || 0), 0);
    const projectViews = Math.max(projectViewsFromEvents, projectViewsSum);
    const resumeDownloads = s.resume.downloads || 0;

    const byDate = new Map();
    for (const evt of s.analytics) {
      const entry = byDate.get(evt.dateKey) || {
        date: evt.dateKey,
        visits: 0,
        projectViews: 0,
        resumeDownloads: 0,
        contacts: 0,
      };
      if (evt.type === 'visit') entry.visits += 1;
      if (evt.type === 'project_view') entry.projectViews += 1;
      if (evt.type === 'resume_download') entry.resumeDownloads += 1;
      if (evt.type === 'contact_submission') entry.contacts += 1;
      byDate.set(evt.dateKey, entry);
    }

    const dailySeries = Array.from(byDate.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);

    const sourceMap = new Map();
    for (const evt of s.analytics.filter((e) => e.type === 'visit')) {
      const key = evt.source || 'Direct';
      sourceMap.set(key, (sourceMap.get(key) || 0) + 1);
    }
    const sourceBreakdown = Array.from(sourceMap.entries())
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count);

    const aiLogs = Array.isArray(s.aiUsageLogs) ? s.aiUsageLogs : [];
    const totalAiRequests = aiLogs.length;
    const aiRequestsToday = this.getTodayAiUsageCount();
    const aiFeatureMap = new Map();
    for (const item of aiLogs) {
      aiFeatureMap.set(item.feature, (aiFeatureMap.get(item.feature) || 0) + 1);
    }
    const aiFeatureBreakdown = Array.from(aiFeatureMap.entries())
      .map(([feature, count]) => ({ feature, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalProjects,
      publishedProjects,
      draftProjects,
      totalSkills,
      totalSkillCategories: (s.skillCategories || []).length,
      totalTestimonials: (s.testimonials || []).length,
      totalMessages,
      unreadMessages,
      websiteVisits,
      resumeDownloads,
      projectViews,
      totalAiRequests,
      aiRequestsToday,
      aiFeatureBreakdown,
      storageMode: this.storageMode,
      dailySeries,
      sourceBreakdown,
      recentActivity: s.activityLogs.slice(0, 20),
    };
  }
}

export const portfolioStore = new PortfolioStore();
