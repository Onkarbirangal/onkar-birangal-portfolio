import express from 'express';
import * as adminController from '../controllers/adminController.js';
import * as aiController from '../controllers/aiController.js';
import * as authController from '../controllers/authController.js';
import * as portfolioController from '../controllers/portfolioController.js';
import {
  aiRateLimiter,
  contactRateLimiter,
  loginRateLimiter,
  requireAdminAuth,
} from '../middleware/security.js';
import { UPLOADS_DIR, uploadMiddleware } from '../services/mediaService.js';

export { UPLOADS_DIR };

export function createApiRouter() {
  const router = express.Router();

  // Health & Database Monitoring
  router.get('/health', portfolioController.getHealth);
  router.get('/health/database', portfolioController.getDatabaseHealth);

  // Public Portfolio
  router.get('/portfolio', portfolioController.getPortfolio);
  router.get('/profile', portfolioController.getProfile);
  router.get('/projects', portfolioController.getProjects);
  router.get('/projects/:slug', portfolioController.getProjectBySlug);
  router.get('/skills', portfolioController.getSkills);
  router.get('/skill-categories', portfolioController.getSkillCategories);
  router.get('/education', portfolioController.getEducation);
  router.get('/training', portfolioController.getTraining);
  router.get('/experience', portfolioController.getExperience);
  router.get('/achievements', portfolioController.getAchievements);
  router.get('/testimonials', portfolioController.getTestimonials);
  router.get('/settings', portfolioController.getSettings);

  // Resume, GitHub, Analytics & Contact
  router.get('/resume', portfolioController.getResume);
  router.post('/resume/download', portfolioController.trackResumeDownload);
  router.get('/github', portfolioController.getGitHub);
  router.post('/analytics/visit', portfolioController.trackVisit);
  router.post('/contact', contactRateLimiter, portfolioController.submitContact);

  // ONKAR AI
  router.get('/ai/status', aiController.getAiStatus);
  router.post('/ai/chat', aiRateLimiter, aiController.handleAiChat);
  router.post('/ai/explain-project', aiRateLimiter, aiController.handleExplainProject);
  router.post('/ai/resume-assist', aiRateLimiter, aiController.handleResumeAssist);

  // Authentication
  router.get('/auth/status', authController.getAuthStatus);
  router.post('/auth/setup', loginRateLimiter, authController.setupAdmin);
  router.post('/auth/login', loginRateLimiter, authController.loginAdmin);
  router.post('/auth/logout', authController.logoutAdmin);
  router.get('/auth/me', requireAdminAuth, authController.getMe);
  router.post('/auth/change-password', requireAdminAuth, authController.changePassword);

  // Protected Admin Routes
  router.get('/admin/stats', requireAdminAuth, adminController.getAdminStats);
  router.get('/admin/overview', requireAdminAuth, adminController.getAdminOverview);
  router.get('/admin/system-status', requireAdminAuth, adminController.getAdminSystemStatus);
  router.post('/admin/ai/assist', requireAdminAuth, aiRateLimiter, aiController.handleAdminAiAssist);
  router.get('/admin/ai/logs', requireAdminAuth, aiController.getAdminAiLogs);

  router.put('/admin/profile', requireAdminAuth, adminController.updateProfile);

  router.get('/admin/projects', requireAdminAuth, adminController.getAdminProjects);
  router.post('/admin/projects', requireAdminAuth, adminController.createProject);
  router.put('/admin/projects/:id', requireAdminAuth, adminController.updateProject);
  router.delete('/admin/projects/:id', requireAdminAuth, adminController.deleteProject);

  router.post('/admin/skills', requireAdminAuth, adminController.createSkill);
  router.put('/admin/skills/reorder', requireAdminAuth, adminController.reorderSkills);
  router.put('/admin/skills/:id', requireAdminAuth, adminController.updateSkill);
  router.delete('/admin/skills/:id', requireAdminAuth, adminController.deleteSkill);

  router.get('/admin/skill-categories', requireAdminAuth, adminController.getAdminSkillCategories);
  router.post('/admin/skill-categories', requireAdminAuth, adminController.createSkillCategory);
  router.put('/admin/skill-categories/:id', requireAdminAuth, adminController.updateSkillCategory);
  router.delete('/admin/skill-categories/:id', requireAdminAuth, adminController.deleteSkillCategory);

  router.post('/admin/education', requireAdminAuth, adminController.createEducation);
  router.put('/admin/education/:id', requireAdminAuth, adminController.updateEducation);
  router.delete('/admin/education/:id', requireAdminAuth, adminController.deleteEducation);

  router.post('/admin/training', requireAdminAuth, adminController.createTraining);
  router.put('/admin/training/:id', requireAdminAuth, adminController.updateTraining);
  router.delete('/admin/training/:id', requireAdminAuth, adminController.deleteTraining);

  router.post('/admin/experience', requireAdminAuth, adminController.createExperience);
  router.put('/admin/experience/:id', requireAdminAuth, adminController.updateExperience);
  router.delete('/admin/experience/:id', requireAdminAuth, adminController.deleteExperience);

  router.post('/admin/achievements', requireAdminAuth, adminController.createAchievement);
  router.delete('/admin/achievements/:id', requireAdminAuth, adminController.deleteAchievement);

  router.get('/admin/testimonials', requireAdminAuth, adminController.getAdminTestimonials);
  router.post('/admin/testimonials', requireAdminAuth, adminController.createTestimonial);
  router.put('/admin/testimonials/:id', requireAdminAuth, adminController.updateTestimonial);
  router.delete('/admin/testimonials/:id', requireAdminAuth, adminController.deleteTestimonial);

  router.get('/admin/messages', requireAdminAuth, adminController.getMessages);
  router.patch('/admin/messages/:id', requireAdminAuth, adminController.updateMessageStatus);
  router.delete('/admin/messages/:id', requireAdminAuth, adminController.deleteMessage);

  router.put('/admin/resume', requireAdminAuth, adminController.updateResume);
  router.delete('/admin/resume', requireAdminAuth, adminController.deleteResume);
  router.post('/admin/upload', requireAdminAuth, uploadMiddleware.single('file'), adminController.uploadMedia);
  router.delete('/admin/media/:id', requireAdminAuth, adminController.deleteMedia);

  router.put('/admin/settings', requireAdminAuth, adminController.updateSettings);
  router.get('/admin/export', requireAdminAuth, adminController.exportBackup);

  return router;
}
