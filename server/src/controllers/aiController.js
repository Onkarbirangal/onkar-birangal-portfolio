import {
  AiServiceError,
  answerPortfolioQuestion,
  assistAdminContent,
  assistWithResume,
  explainPortfolioProject,
  getAiProviderStatus,
} from '../services/aiService.js';
import { portfolioStore } from '../services/store.js';
import {
  validateAdminContentAssistRequest,
  validateAiChatRequest,
  validateProjectExplainRequest,
  validateResumeAssistRequest,
} from '../validators/aiValidation.js';

export function buildPublicAiStatus() {
  const aiConfig = portfolioStore.getState().settings.aiConfig;
  const providerStatus = getAiProviderStatus(aiConfig.preferredProvider);
  return {
    configured: providerStatus.configured,
    enabled: aiConfig.enabled,
    provider: providerStatus.provider,
    label: providerStatus.label,
    preferredProvider: aiConfig.preferredProvider,
    assistantName: aiConfig.assistantName,
    greeting: aiConfig.greeting,
    maxTurnsPerSession: aiConfig.maxTurnsPerSession,
    dailyLimit: aiConfig.dailyLimit,
    usedToday: portfolioStore.getTodayAiUsageCount(),
  };
}

function checkPublicAiAvailability(res) {
  const aiConfig = portfolioStore.getState().settings.aiConfig;
  if (!aiConfig.enabled) {
    res.status(503).json({
      error: 'The AI assistant is currently paused by the portfolio administrator.',
      code: 'DISABLED',
    });
    return false;
  }
  const usedToday = portfolioStore.getTodayAiUsageCount();
  if (usedToday >= aiConfig.dailyLimit) {
    res.status(429).json({
      error: 'Daily AI assistant usage limit reached. Please try again tomorrow or use the contact form.',
      code: 'DAILY_LIMIT',
    });
    return false;
  }
  return true;
}

export function getAiStatus(_req, res) {
  res.json(buildPublicAiStatus());
}

export async function handleAiChat(req, res) {
  if (!checkPublicAiAvailability(res)) return;

  const check = validateAiChatRequest(req.body || {});
  if (!check.valid || !check.sanitized) {
    res.status(400).json({ error: check.error || 'Invalid AI request.' });
    return;
  }

  const startedAt = Date.now();
  try {
    const state = portfolioStore.getState();
    const maxTurns = state.settings.aiConfig?.maxTurnsPerSession || 12;
    const result = await answerPortfolioQuestion({
      message: check.sanitized.message,
      history: check.sanitized.history.slice(-maxTurns),
      state,
    });
    await portfolioStore.recordAiUsage({
      feature: 'chat',
      provider: result.provider,
      success: true,
      statusCode: 200,
      latencyMs: Date.now() - startedAt,
      summary: check.sanitized.message.slice(0, 80),
    });
    res.json(result);
  } catch (err) {
    const statusCode = err instanceof AiServiceError ? err.statusCode : 502;
    await portfolioStore.recordAiUsage({
      feature: 'chat',
      provider:
        getAiProviderStatus(portfolioStore.getState().settings.aiConfig?.preferredProvider).provider ||
        'unconfigured',
      success: false,
      statusCode,
      latencyMs: Date.now() - startedAt,
      summary: check.sanitized.message.slice(0, 80),
    });
    if (err instanceof AiServiceError) {
      res.status(err.statusCode).json({ error: err.message, code: err.code });
      return;
    }
    res.status(502).json({
      error: 'Unable to generate an AI response right now. Please try again shortly.',
    });
  }
}

export async function handleExplainProject(req, res) {
  if (!checkPublicAiAvailability(res)) return;

  const check = validateProjectExplainRequest(req.body || {});
  if (!check.valid || !check.sanitized) {
    res.status(400).json({ error: check.error || 'Invalid project explainer request.' });
    return;
  }

  const state = portfolioStore.getState();
  const project = state.projects.find((p) => p.slug === check.sanitized.slug && p.published);
  if (!project) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }

  const startedAt = Date.now();
  try {
    const result = await explainPortfolioProject({
      project,
      profile: state.profile,
      mode: check.sanitized.mode,
      question: check.sanitized.question,
      history: check.sanitized.history,
      preferredProvider: state.settings.aiConfig?.preferredProvider || 'auto',
    });
    await portfolioStore.recordAiUsage({
      feature: 'explain-project',
      provider: result.provider,
      success: true,
      statusCode: 200,
      latencyMs: Date.now() - startedAt,
      summary: `${project.name} (${check.sanitized.mode})`,
    });
    res.json(result);
  } catch (err) {
    const statusCode = err instanceof AiServiceError ? err.statusCode : 502;
    await portfolioStore.recordAiUsage({
      feature: 'explain-project',
      provider: getAiProviderStatus(state.settings.aiConfig?.preferredProvider).provider || 'unconfigured',
      success: false,
      statusCode,
      latencyMs: Date.now() - startedAt,
      summary: `${project.name} (${check.sanitized.mode})`,
    });
    if (err instanceof AiServiceError) {
      res.status(err.statusCode).json({ error: err.message, code: err.code });
      return;
    }
    res.status(502).json({
      error: 'Unable to explain this project right now. Please try again shortly.',
    });
  }
}

export async function handleResumeAssist(req, res) {
  if (!checkPublicAiAvailability(res)) return;

  const check = validateResumeAssistRequest(req.body || {});
  if (!check.valid || !check.sanitized) {
    res.status(400).json({ error: check.error || 'Invalid resume assistant request.' });
    return;
  }

  const startedAt = Date.now();
  const state = portfolioStore.getState();
  try {
    const result = await assistWithResume({
      mode: check.sanitized.mode,
      question: check.sanitized.question,
      history: check.sanitized.history,
      state,
    });
    await portfolioStore.recordAiUsage({
      feature: 'resume-assistant',
      provider: result.provider,
      success: true,
      statusCode: 200,
      latencyMs: Date.now() - startedAt,
      summary:
        check.sanitized.mode === 'custom'
          ? check.sanitized.question.slice(0, 80)
          : `Mode: ${check.sanitized.mode}`,
    });
    res.json(result);
  } catch (err) {
    const statusCode = err instanceof AiServiceError ? err.statusCode : 502;
    await portfolioStore.recordAiUsage({
      feature: 'resume-assistant',
      provider: getAiProviderStatus(state.settings.aiConfig?.preferredProvider).provider || 'unconfigured',
      success: false,
      statusCode,
      latencyMs: Date.now() - startedAt,
      summary: `Mode: ${check.sanitized.mode}`,
    });
    if (err instanceof AiServiceError) {
      res.status(err.statusCode).json({ error: err.message, code: err.code });
      return;
    }
    res.status(502).json({
      error: 'Unable to generate resume insights right now. Please try again shortly.',
    });
  }
}

export async function handleAdminAiAssist(req, res) {
  const check = validateAdminContentAssistRequest(req.body || {});
  if (!check.valid || !check.sanitized) {
    res.status(400).json({ error: check.error || 'Invalid AI content assist request.' });
    return;
  }

  const startedAt = Date.now();
  const state = portfolioStore.getState();
  try {
    const result = await assistAdminContent({
      task: check.sanitized.task,
      inputText: check.sanitized.inputText,
      contextTitle: check.sanitized.contextTitle,
      technologies: check.sanitized.technologies,
      state,
    });
    await portfolioStore.recordAiUsage({
      feature: 'admin-content',
      provider: result.provider,
      success: true,
      statusCode: 200,
      latencyMs: Date.now() - startedAt,
      summary: `${check.sanitized.task}${check.sanitized.contextTitle ? `: ${check.sanitized.contextTitle}` : ''}`,
    });
    portfolioStore.logActivity(
      'Generated',
      'AI Content Preview',
      `${check.sanitized.task}${check.sanitized.contextTitle ? ` for ${check.sanitized.contextTitle}` : ''}`
    );
    await portfolioStore.save();
    res.json(result);
  } catch (err) {
    const statusCode = err instanceof AiServiceError ? err.statusCode : 502;
    await portfolioStore.recordAiUsage({
      feature: 'admin-content',
      provider: getAiProviderStatus(state.settings.aiConfig?.preferredProvider).provider || 'unconfigured',
      success: false,
      statusCode,
      latencyMs: Date.now() - startedAt,
      summary: check.sanitized.task,
    });
    if (err instanceof AiServiceError) {
      res.status(err.statusCode).json({ error: err.message, code: err.code });
      return;
    }
    res.status(502).json({
      error: 'Unable to generate AI content suggestions right now.',
    });
  }
}

export function getAdminAiLogs(_req, res) {
  const s = portfolioStore.getState();
  res.json({
    logs: (s.aiUsageLogs || []).slice(0, 100),
    aiConfig: s.settings.aiConfig,
    status: buildPublicAiStatus(),
    totalAiRequests: (s.aiUsageLogs || []).length,
    aiRequestsToday: portfolioStore.getTodayAiUsageCount(),
  });
}
