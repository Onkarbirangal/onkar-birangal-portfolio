import mongoose, { Schema } from 'mongoose';

// Complete MongoDB Atlas / MongoDB Compass Mongoose Schemas (database: onkar_portfolio)
// Explicit collection names match all 16 core collections + AI usage & snapshot support.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const AdminSchema = new Schema(
  {
    email: {
      type: String,
      required: [true, 'Admin email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Admin email must be valid'],
    },
    passwordHash: { type: String, default: null },
    role: { type: String, enum: ['admin'], default: 'admin' },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true, collection: 'admins' }
);

const ProfileSchema = new Schema(
  {
    key: { type: String, default: 'primary', unique: true, index: true },
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    shortName: { type: String, default: 'OB.', trim: true, maxlength: 16 },
    professionalTitle: { type: String, required: true, trim: true, maxlength: 160 },
    animatedRoles: [{ type: String, trim: true, maxlength: 80 }],
    tagline: { type: String, default: '', trim: true, maxlength: 240 },
    heroDescription: { type: String, default: '', trim: true, maxlength: 600 },
    aboutIntro: { type: String, default: '', trim: true, maxlength: 1500 },
    technicalInterests: { type: String, default: '', trim: true, maxlength: 800 },
    developmentPhilosophy: { type: String, default: '', trim: true, maxlength: 800 },
    careerGoals: { type: String, default: '', trim: true, maxlength: 800 },
    location: { type: String, default: '', trim: true, maxlength: 120 },
    phone: { type: String, default: '', trim: true, maxlength: 40 },
    email: { type: String, default: '', trim: true, lowercase: true, maxlength: 160 },
    linkedinUrl: { type: String, default: '', trim: true, maxlength: 300 },
    githubUrl: { type: String, default: '', trim: true, maxlength: 300 },
    githubUsername: { type: String, default: 'Onkarbirangal', trim: true, maxlength: 60 },
    avatarUrl: { type: String, default: '', trim: true, maxlength: 400 },
    showAvailability: { type: Boolean, default: false },
    availabilityText: { type: String, default: '', trim: true, maxlength: 120 },
  },
  { timestamps: true, collection: 'profiles' }
);

const ProjectSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
      trim: true,
      match: [SLUG_REGEX, 'Slug must be URL-safe lowercase alphanumeric with hyphens'],
    },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 140 },
    shortDescription: { type: String, required: true, trim: true, minlength: 5, maxlength: 400 },
    detailedDescription: { type: String, default: '', trim: true, maxlength: 2500 },
    category: { type: String, required: true, index: true, trim: true, maxlength: 40 },
    status: { type: String, enum: ['Live', 'Completed', 'In Development'], default: 'Live' },
    technologies: [{ type: String, trim: true, maxlength: 40 }],
    features: [{ type: String, trim: true, maxlength: 200 }],
    challenges: { type: String, default: '', trim: true, maxlength: 1000 },
    solutions: { type: String, default: '', trim: true, maxlength: 1000 },
    liveUrl: { type: String, default: '', trim: true, maxlength: 400 },
    githubUrl: { type: String, default: '', trim: true, maxlength: 400 },
    thumbnailUrl: { type: String, default: '', trim: true, maxlength: 400 },
    screenshots: [{ type: String, trim: true, maxlength: 400 }],
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0, min: 0 },
    views: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'projects' }
);
ProjectSchema.index({ published: 1, featured: -1, order: 1 });
ProjectSchema.index({ category: 1, published: 1, order: 1 });

const SkillCategorySchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, unique: true, trim: true, maxlength: 60 },
    description: { type: String, default: '', trim: true, maxlength: 240 },
    order: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'skillcategories' }
);
SkillCategorySchema.index({ order: 1 });

const SkillSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 80 },
    category: { type: String, required: true, index: true, trim: true, maxlength: 60 },
    description: { type: String, default: '', trim: true, maxlength: 240 },
    level: { type: String, default: '', trim: true, maxlength: 40 },
    order: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'skills' }
);
SkillSchema.index({ category: 1, order: 1 });

const EducationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    degree: { type: String, required: true, trim: true, maxlength: 140 },
    institution: { type: String, required: true, trim: true, maxlength: 160 },
    period: { type: String, required: true, trim: true, maxlength: 60 },
    score: { type: String, default: '', trim: true, maxlength: 60 },
    grade: { type: String, default: '', trim: true, maxlength: 40 },
    status: { type: String, enum: ['Completed', 'In Progress'], default: 'Completed' },
    description: { type: String, default: '', trim: true, maxlength: 400 },
    order: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'education' }
);
EducationSchema.index({ order: 1 });

const TrainingSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    program: { type: String, required: true, trim: true, maxlength: 140 },
    organization: { type: String, required: true, trim: true, maxlength: 140 },
    location: { type: String, default: '', trim: true, maxlength: 120 },
    period: { type: String, default: '', trim: true, maxlength: 60 },
    status: { type: String, default: '', trim: true, maxlength: 60 },
    topics: [{ type: String, trim: true, maxlength: 80 }],
    description: { type: String, default: '', trim: true, maxlength: 500 },
    order: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'training' }
);
TrainingSchema.index({ order: 1 });

const ExperienceSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    context: { type: String, required: true, trim: true, maxlength: 120 },
    period: { type: String, required: true, trim: true, maxlength: 60 },
    type: { type: String, default: 'Learning Journey', trim: true, maxlength: 40 },
    summary: { type: String, default: '', trim: true, maxlength: 500 },
    highlights: [{ type: String, trim: true, maxlength: 160 }],
    order: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'experience' }
);
ExperienceSchema.index({ order: 1 });

const AchievementSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    category: { type: String, default: 'Engineering', trim: true, maxlength: 60 },
    description: { type: String, default: '', trim: true, maxlength: 400 },
    order: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'achievements' }
);
AchievementSchema.index({ order: 1 });

const ContactMessageSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    email: {
      type: String,
      required: true,
      index: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Sender email must be valid'],
    },
    subject: { type: String, required: true, trim: true, minlength: 3, maxlength: 180 },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 },
    status: { type: String, enum: ['unread', 'read', 'replied', 'archived'], default: 'unread', index: true },
  },
  { timestamps: true, collection: 'contactmessages' }
);
ContactMessageSchema.index({ status: 1, createdAt: -1 });

const ResumeSchema = new Schema(
  {
    key: { type: String, default: 'primary', unique: true, index: true },
    fileName: { type: String, required: true, trim: true, maxlength: 140 },
    fileUrl: { type: String, default: '', trim: true, maxlength: 400 },
    version: { type: String, default: 'v1.0', trim: true, maxlength: 40 },
    downloads: { type: Number, default: 0, min: 0 },
    summary: { type: String, default: '', trim: true, maxlength: 600 },
  },
  { timestamps: true, collection: 'resumes' }
);

const MediaSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    fileName: { type: String, required: true, trim: true, maxlength: 260 },
    originalName: { type: String, required: true, trim: true, maxlength: 160 },
    mimeType: { type: String, required: true, trim: true, maxlength: 80 },
    sizeBytes: { type: Number, default: 0, min: 0 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    category: { type: String, enum: ['image', 'resume', 'project'], default: 'image', index: true },
    storageProvider: { type: String, enum: ['cloudinary', 'local-disk'], default: 'local-disk' },
    uploadedAt: { type: String, required: true },
  },
  { timestamps: true, collection: 'media' }
);
MediaSchema.index({ category: 1, uploadedAt: -1 });

const SiteSettingsSchema = new Schema(
  {
    key: { type: String, default: 'primary', unique: true, index: true },
    siteTitle: { type: String, required: true, trim: true, maxlength: 140 },
    metaDescription: { type: String, default: '', trim: true, maxlength: 300 },
    seoKeywords: { type: String, default: '', trim: true, maxlength: 400 },
    brandMark: { type: String, default: 'OB.', trim: true, maxlength: 16 },
    defaultTheme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    enableAnimations: { type: Boolean, default: true },
    footerTagline: { type: String, default: '', trim: true, maxlength: 180 },
    maintenanceMode: { type: Boolean, default: false },
    aiConfig: {
      enabled: { type: Boolean, default: true },
      assistantName: { type: String, default: 'ONKAR AI', trim: true, maxlength: 60 },
      greeting: { type: String, default: '', trim: true, maxlength: 300 },
      preferredProvider: {
        type: String,
        enum: ['auto', 'gemini', 'openai', 'ollama'],
        default: 'auto',
      },
      maxTurnsPerSession: { type: Number, default: 12, min: 2, max: 30 },
      dailyLimit: { type: Number, default: 120, min: 10, max: 1000 },
    },
  },
  { timestamps: true, collection: 'sitesettings' }
);

const AnalyticsSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    type: {
      type: String,
      enum: ['visit', 'project_view', 'resume_download', 'contact_submission'],
      required: true,
      index: true,
    },
    path: { type: String, default: '/', trim: true, maxlength: 160 },
    targetId: { type: String, default: '', trim: true, maxlength: 80 },
    source: { type: String, default: 'Direct', trim: true, maxlength: 60 },
    dateKey: { type: String, required: true, index: true },
    timestamp: { type: String, required: true },
  },
  { timestamps: true, collection: 'analytics' }
);
AnalyticsSchema.index({ type: 1, dateKey: -1 });

const ActivityLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    action: { type: String, required: true, trim: true, maxlength: 60 },
    entity: { type: String, required: true, trim: true, maxlength: 80 },
    details: { type: String, default: '', trim: true, maxlength: 300 },
    timestamp: { type: String, required: true, index: true },
  },
  { timestamps: true, collection: 'activitylogs' }
);

const TestimonialSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    authorName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    authorRole: { type: String, default: '', trim: true, maxlength: 120 },
    organization: { type: String, default: '', trim: true, maxlength: 120 },
    quote: { type: String, required: true, trim: true, minlength: 10, maxlength: 1200 },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    avatarUrl: { type: String, default: '', trim: true, maxlength: 400 },
    published: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'testimonials' }
);
TestimonialSchema.index({ published: 1, order: 1 });

const AiUsageLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true, trim: true },
    feature: {
      type: String,
      enum: ['chat', 'explain-project', 'resume-assistant', 'admin-content'],
      required: true,
      index: true,
    },
    provider: { type: String, default: 'unconfigured' },
    success: { type: Boolean, default: true },
    statusCode: { type: Number, default: 200 },
    latencyMs: { type: Number, default: 0, min: 0 },
    summary: { type: String, default: '', maxlength: 160 },
    timestamp: { type: String, required: true, index: true },
  },
  { timestamps: true, collection: 'aiusagelogs' }
);

const PortfolioStateSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, collection: 'portfoliostates' }
);

export const AdminModel = mongoose.models.Admin || mongoose.model('Admin', AdminSchema);
export const ProfileModel = mongoose.models.Profile || mongoose.model('Profile', ProfileSchema);
export const ProjectModel = mongoose.models.Project || mongoose.model('Project', ProjectSchema);
export const SkillCategoryModel =
  mongoose.models.SkillCategory || mongoose.model('SkillCategory', SkillCategorySchema);
export const SkillModel = mongoose.models.Skill || mongoose.model('Skill', SkillSchema);
export const EducationModel = mongoose.models.Education || mongoose.model('Education', EducationSchema);
export const TrainingModel = mongoose.models.Training || mongoose.model('Training', TrainingSchema);
export const ExperienceModel = mongoose.models.Experience || mongoose.model('Experience', ExperienceSchema);
export const AchievementModel = mongoose.models.Achievement || mongoose.model('Achievement', AchievementSchema);
export const ContactMessageModel =
  mongoose.models.ContactMessage || mongoose.model('ContactMessage', ContactMessageSchema);
export const ResumeModel = mongoose.models.Resume || mongoose.model('Resume', ResumeSchema);
export const MediaModel = mongoose.models.Media || mongoose.model('Media', MediaSchema);
export const SiteSettingsModel =
  mongoose.models.SiteSettings || mongoose.model('SiteSettings', SiteSettingsSchema);
export const AnalyticsModel = mongoose.models.Analytics || mongoose.model('Analytics', AnalyticsSchema);
export const ActivityLogModel =
  mongoose.models.ActivityLog || mongoose.model('ActivityLog', ActivityLogSchema);
export const TestimonialModel =
  mongoose.models.Testimonial || mongoose.model('Testimonial', TestimonialSchema);
export const AiUsageLogModel =
  mongoose.models.AiUsageLog || mongoose.model('AiUsageLog', AiUsageLogSchema);
export const PortfolioStateModel =
  mongoose.models.PortfolioState || mongoose.model('PortfolioState', PortfolioStateSchema);

export const CORE_COLLECTION_MODELS = {
  admins: AdminModel,
  profiles: ProfileModel,
  projects: ProjectModel,
  skills: SkillModel,
  skillcategories: SkillCategoryModel,
  education: EducationModel,
  training: TrainingModel,
  experience: ExperienceModel,
  achievements: AchievementModel,
  contactmessages: ContactMessageModel,
  resumes: ResumeModel,
  media: MediaModel,
  sitesettings: SiteSettingsModel,
  analytics: AnalyticsModel,
  activitylogs: ActivityLogModel,
  testimonials: TestimonialModel,
};
