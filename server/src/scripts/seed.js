import mongoose from 'mongoose';
import {
  connectDatabase,
  disconnectDatabase,
  getDatabaseHealthSummary,
  getDatabaseName,
} from '../config/database.js';
import { loadEnvironment } from '../config/env.js';
import { createInitialSeedState } from '../data/seedData.js';
import { deriveSkillCategoriesFromSkills } from '../services/store.js';
import {
  AchievementModel,
  ActivityLogModel,
  AdminModel,
  AiUsageLogModel,
  AnalyticsModel,
  CORE_COLLECTION_MODELS,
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

loadEnvironment();

async function ensureCollectionExists(Model) {
  const db = mongoose.connection.db;
  if (!db) return;
  const colName = Model.collection.collectionName;
  const existing = await db.listCollections({ name: colName }, { nameOnly: true }).toArray();
  if (existing.length === 0) {
    await Model.createCollection();
  }
}

async function upsertListNonDestructive(Model, items) {
  const list = Array.isArray(items) ? items : [];
  if (list.length === 0) {
    await ensureCollectionExists(Model);
    return { inserted: 0, preserved: 0 };
  }

  let inserted = 0;
  let preserved = 0;
  for (const item of list) {
    if (!item || !item.id) continue;
    const result = await Model.updateOne(
      { id: item.id },
      { $setOnInsert: item },
      { upsert: true }
    );
    if (result.upsertedCount > 0) inserted += 1;
    else preserved += 1;
  }
  return { inserted, preserved };
}

async function seedMongoDatabase() {
  const preHealth = getDatabaseHealthSummary();
  console.log(
    `[Seed] Connecting to MongoDB (${preHealth.provider}) database "${getDatabaseName()}" ...`
  );
  await connectDatabase({ timeoutMs: 10000 });

  const seed = createInitialSeedState();
  const skillCategories = deriveSkillCategoriesFromSkills(seed.skills);

  // Non-destructive singleton upserts ($setOnInsert preserves any admin edits on re-run)
  await Promise.all([
    ProfileModel.updateOne(
      { key: 'primary' },
      { $setOnInsert: { ...seed.profile, key: 'primary' } },
      { upsert: true }
    ),
    ResumeModel.updateOne(
      { key: 'primary' },
      { $setOnInsert: { ...seed.resume, key: 'primary' } },
      { upsert: true }
    ),
    SiteSettingsModel.updateOne(
      { key: 'primary' },
      { $setOnInsert: { ...seed.settings, key: 'primary' } },
      { upsert: true }
    ),
  ]);

  // Non-destructive list upserts ($setOnInsert by stable id)
  const [projectsRes, skillsRes, catRes, eduRes, trainRes, expRes, achRes, mediaRes] =
    await Promise.all([
      upsertListNonDestructive(ProjectModel, seed.projects),
      upsertListNonDestructive(SkillModel, seed.skills),
      upsertListNonDestructive(SkillCategoryModel, skillCategories),
      upsertListNonDestructive(EducationModel, seed.education),
      upsertListNonDestructive(TrainingModel, seed.training),
      upsertListNonDestructive(ExperienceModel, seed.experience),
      upsertListNonDestructive(AchievementModel, seed.achievements),
      upsertListNonDestructive(MediaModel, seed.media),
    ]);

  // Initialize operational collections as empty (never seed insecure default admin, fake messages, fake analytics, or fake testimonials)
  await Promise.all([
    ensureCollectionExists(AdminModel),
    ensureCollectionExists(ContactMessageModel),
    ensureCollectionExists(AnalyticsModel),
    ensureCollectionExists(ActivityLogModel),
    ensureCollectionExists(TestimonialModel),
    ensureCollectionExists(AiUsageLogModel),
    PortfolioStateModel.updateOne(
      { key: 'onkar_portfolio_primary' },
      {
        $setOnInsert: {
          key: 'onkar_portfolio_primary',
          payload: { ...seed, skillCategories, testimonials: [] },
        },
      },
      { upsert: true }
    ),
  ]);

  // Ensure all defined Mongoose indexes exist in Atlas / Compass
  await Promise.all(
    Object.values(CORE_COLLECTION_MODELS).map((Model) => Model.createIndexes())
  );

  const counts = {};
  for (const [collectionName, Model] of Object.entries(CORE_COLLECTION_MODELS)) {
    counts[collectionName] = await Model.countDocuments();
  }

  console.log(
    `[Seed] Idempotent seed completed for database "${getDatabaseName()}" (existing admin edits preserved).`
  );
  console.log('[Seed] Summary (newly inserted / already preserved):', {
    projects: projectsRes,
    skills: skillsRes,
    skillcategories: catRes,
    education: eduRes,
    training: trainRes,
    experience: expRes,
    achievements: achRes,
    media: mediaRes,
  });
  console.log('[Seed] Core collection document counts (inspectable in MongoDB Compass):');
  console.table(counts);
  console.log(
    '[Seed] Security note: No default admin password was created. Run "npm run create-admin" to configure your admin account.'
  );
  await disconnectDatabase();
}

seedMongoDatabase().catch(async (err) => {
  console.error('[Seed] Failed to seed MongoDB:', err instanceof Error ? err.message : String(err));
  console.error(
    '[Seed] Configure a valid MongoDB Atlas MONGODB_URI in server/.env (or start local MongoDB) and verify your IP allowlist.'
  );
  try {
    await disconnectDatabase();
  } catch {
    // Ignore cleanup errors
  }
  process.exit(1);
});
