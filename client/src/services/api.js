import axios from 'axios';

// Auth token is held strictly in JS memory (never localStorage or sessionStorage);
// HTTP-only cookie set by Express handles secure session persistence across reloads.
let inMemoryAuthToken = null;

export function setAuthToken(token) {
  inMemoryAuthToken = token;
}

export function getAuthToken() {
  return inMemoryAuthToken;
}

export function resolveApiBaseUrl() {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/$/, '');
  }
  // Falls back to Vite dev proxy (/api -> http://127.0.0.1:5000/api)
  return '/api';
}

export class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  withCredentials: true,
  timeout: 20000,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
});

apiClient.interceptors.request.use((config) => {
  if (inMemoryAuthToken && config.requiresAuth !== false) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${inMemoryAuthToken}`;
  }
  return config;
});

async function request(path, config = {}, requiresAuth = false) {
  try {
    const response = await apiClient.request({
      url: path,
      ...config,
      requiresAuth,
    });
    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status || 0;
      const data = err.response?.data;
      const message =
        (data && typeof data === 'object' && data.error) ||
        (status ? `Request failed (${status})` : 'Unable to connect to the backend API server.');
      throw new ApiError(message, status, data?.errors);
    }
    throw new ApiError(err instanceof Error ? err.message : 'Unexpected network error.', 0);
  }
}

export const api = {
  // Health & Public Portfolio
  getHealth: () => request('/health'),
  getDatabaseHealth: () => request('/health/database'),
  getPortfolio: () => request('/portfolio'),
  getProjectBySlug: (slug) => request(`/projects/${encodeURIComponent(slug)}`),
  getSkillCategories: () => request('/skill-categories'),
  getTestimonials: () => request('/testimonials'),
  getGitHub: () => request('/github'),
  trackVisit: (path, referrer) =>
    request('/analytics/visit', {
      method: 'POST',
      data: { path, referrer },
    }),
  trackResumeDownload: () =>
    request('/resume/download', {
      method: 'POST',
    }),
  submitContact: (payload) =>
    request('/contact', {
      method: 'POST',
      data: payload,
    }),

  // ONKAR AI Assistant, Resume Assistant & Project Explainer
  getAiStatus: () => request('/ai/status'),
  sendAiChat: (payload) =>
    request('/ai/chat', {
      method: 'POST',
      data: payload,
    }),
  explainProject: (payload) =>
    request('/ai/explain-project', {
      method: 'POST',
      data: payload,
    }),
  assistResume: (payload) =>
    request('/ai/resume-assist', {
      method: 'POST',
      data: payload,
    }),

  // Authentication
  getAuthStatus: () => request('/auth/status'),
  setupAdmin: (email, password, setupSecret) =>
    request('/auth/setup', {
      method: 'POST',
      data: { email, password, ...(setupSecret ? { setupSecret } : {}) },
    }),
  loginAdmin: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      data: { email, password },
    }),
  logoutAdmin: () =>
    request('/auth/logout', {
      method: 'POST',
    }),
  getMe: () => request('/auth/me', { method: 'GET' }, true),
  changePassword: (currentPassword, newPassword) =>
    request(
      '/auth/change-password',
      {
        method: 'POST',
        data: { currentPassword, newPassword },
      },
      true
    ),

  // Admin Overview & CRUD
  getAdminOverview: () => request('/admin/overview', { method: 'GET' }, true),
  adminAiAssist: (payload) =>
    request('/admin/ai/assist', { method: 'POST', data: payload }, true),
  getAdminAiLogs: () => request('/admin/ai/logs', { method: 'GET' }, true),
  getAdminSystemStatus: () => request('/admin/system-status', { method: 'GET' }, true),

  updateProfile: (payload) =>
    request('/admin/profile', { method: 'PUT', data: payload }, true),

  createProject: (payload) =>
    request('/admin/projects', { method: 'POST', data: payload }, true),
  updateProject: (id, payload) =>
    request(`/admin/projects/${encodeURIComponent(id)}`, { method: 'PUT', data: payload }, true),
  deleteProject: (id) =>
    request(`/admin/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),

  createSkill: (payload) =>
    request('/admin/skills', { method: 'POST', data: payload }, true),
  updateSkill: (id, payload) =>
    request(`/admin/skills/${encodeURIComponent(id)}`, { method: 'PUT', data: payload }, true),
  deleteSkill: (id) =>
    request(`/admin/skills/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),
  reorderSkills: (orderedIds) =>
    request('/admin/skills/reorder', { method: 'PUT', data: { orderedIds } }, true),

  getAdminSkillCategories: () =>
    request('/admin/skill-categories', { method: 'GET' }, true),
  createSkillCategory: (payload) =>
    request('/admin/skill-categories', { method: 'POST', data: payload }, true),
  updateSkillCategory: (id, payload) =>
    request(`/admin/skill-categories/${encodeURIComponent(id)}`, { method: 'PUT', data: payload }, true),
  deleteSkillCategory: (id) =>
    request(`/admin/skill-categories/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),

  createEducation: (payload) =>
    request('/admin/education', { method: 'POST', data: payload }, true),
  updateEducation: (id, payload) =>
    request(`/admin/education/${encodeURIComponent(id)}`, { method: 'PUT', data: payload }, true),
  deleteEducation: (id) =>
    request(`/admin/education/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),

  createTraining: (payload) =>
    request('/admin/training', { method: 'POST', data: payload }, true),
  updateTraining: (id, payload) =>
    request(`/admin/training/${encodeURIComponent(id)}`, { method: 'PUT', data: payload }, true),
  deleteTraining: (id) =>
    request(`/admin/training/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),

  createExperience: (payload) =>
    request('/admin/experience', { method: 'POST', data: payload }, true),
  deleteExperience: (id) =>
    request(`/admin/experience/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),

  createAchievement: (payload) =>
    request('/admin/achievements', { method: 'POST', data: payload }, true),
  deleteAchievement: (id) =>
    request(`/admin/achievements/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),

  getAdminTestimonials: () =>
    request('/admin/testimonials', { method: 'GET' }, true),
  createTestimonial: (payload) =>
    request('/admin/testimonials', { method: 'POST', data: payload }, true),
  updateTestimonial: (id, payload) =>
    request(`/admin/testimonials/${encodeURIComponent(id)}`, { method: 'PUT', data: payload }, true),
  deleteTestimonial: (id) =>
    request(`/admin/testimonials/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),

  getAdminMessages: (params = {}) =>
    request('/admin/messages', { method: 'GET', params }, true),
  updateMessageStatus: (id, status) =>
    request(`/admin/messages/${encodeURIComponent(id)}`, { method: 'PATCH', data: { status } }, true),
  deleteMessage: (id) =>
    request(`/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),

  updateResume: (payload) =>
    request('/admin/resume', { method: 'PUT', data: payload }, true),
  deleteResume: () =>
    request('/admin/resume', { method: 'DELETE' }, true),

  uploadFile: (file, category) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    return request('/admin/upload', { method: 'POST', data: formData }, true);
  },
  deleteMedia: (id) =>
    request(`/admin/media/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),

  updateSettings: (payload) =>
    request('/admin/settings', { method: 'PUT', data: payload }, true),

  exportBackup: async () => {
    const response = await apiClient.get('/admin/export', {
      responseType: 'blob',
      requiresAuth: true,
    });
    return response.data;
  },
};
