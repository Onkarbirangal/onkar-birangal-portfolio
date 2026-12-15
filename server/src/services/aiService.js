import { GoogleGenAI } from "@google/genai";
import {
  buildAdminContentPrompt,
  buildPortfolioKnowledgePrompt,
  buildProjectKnowledgePrompt,
  buildProjectPresetQuestion,
  buildResumeKnowledgePrompt,
  buildResumePresetQuestion
} from "../validators/aiValidation.js";
class AiServiceError extends Error {
  statusCode;
  code;
  constructor(message, statusCode, code) {
    super(message);
    this.name = "AiServiceError";
    this.statusCode = statusCode;
    this.code = code;
  }
}
function getConfiguredGeminiKey() {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === "MY_GEMINI_API_KEY") return null;
  return key;
}
function getConfiguredOpenAiKey() {
  const key = process.env.OPENAI_API_KEY?.trim();
  return key || null;
}
function getConfiguredOllamaUrl() {
  const raw = process.env.OLLAMA_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString().replace(/\/+$/, "");
    }
    return null;
  } catch {
    return null;
  }
}
function getProviderOrder(preferred = "auto") {
  if (preferred === "openai") return ["openai", "gemini", "ollama"];
  if (preferred === "ollama") return ["ollama", "gemini", "openai"];
  return ["gemini", "openai", "ollama"];
}
function getAiProviderStatus(preferred = "auto") {
  const order = getProviderOrder(preferred);
  for (const id of order) {
    if (id === "gemini" && getConfiguredGeminiKey()) {
      return { configured: true, provider: "gemini", label: "Gemini AI" };
    }
    if (id === "openai" && getConfiguredOpenAiKey()) {
      return { configured: true, provider: "openai", label: "OpenAI" };
    }
    if (id === "ollama" && getConfiguredOllamaUrl()) {
      return { configured: true, provider: "ollama", label: "Ollama Local LLM" };
    }
  }
  return { configured: false, provider: null, label: "Not configured" };
}
async function generateWithGemini(apiKey, systemInstruction, history, userMessage) {
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } }
  });
  const contents = [
    ...history.map((turn) => ({
      role: turn.role === "assistant" ? "model" : "user",
      parts: [{ text: turn.content }]
    })),
    {
      role: "user",
      parts: [{ text: userMessage }]
    }
  ];
  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents,
    config: {
      systemInstruction
    }
  });
  const text = response.text?.trim();
  if (!text) {
    throw new AiServiceError(
      "ONKAR AI received an empty response from Gemini. Please try rephrasing your question.",
      502,
      "UPSTREAM_ERROR"
    );
  }
  return text;
}
async function generateWithOpenAi(apiKey, systemInstruction, history, userMessage) {
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemInstruction },
        ...history.map((turn) => ({ role: turn.role, content: turn.content })),
        { role: "user", content: userMessage }
      ]
    })
  });
  if (!res.ok) {
    throw new AiServiceError(
      `OpenAI provider returned status ${res.status}. Please verify server credentials and quota.`,
      502,
      "UPSTREAM_ERROR"
    );
  }
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new AiServiceError("OpenAI returned an empty response.", 502, "UPSTREAM_ERROR");
  }
  return text;
}
async function generateWithOllama(baseUrl, systemInstruction, history, userMessage) {
  const model = process.env.OLLAMA_MODEL?.trim() || "llama3.2";
  const res = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [
        { role: "system", content: systemInstruction },
        ...history.map((turn) => ({ role: turn.role, content: turn.content })),
        { role: "user", content: userMessage }
      ]
    })
  });
  if (!res.ok) {
    throw new AiServiceError(
      `Ollama endpoint returned status ${res.status}. Ensure the Ollama server is reachable.`,
      502,
      "UPSTREAM_ERROR"
    );
  }
  const data = await res.json();
  const text = data.message?.content?.trim();
  if (!text) {
    throw new AiServiceError("Ollama returned an empty response.", 502, "UPSTREAM_ERROR");
  }
  return text;
}
function mapGeminiError(err) {
  if (err instanceof AiServiceError) return err;
  const rawMessage = err instanceof Error ? err.message : String(err);
  const status = err?.status;
  console.error("[ONKAR AI] Gemini request failed:", status || "unknown", rawMessage.slice(0, 220));
  if (status === 400 || status === 403 || rawMessage.includes("API_KEY_INVALID") || rawMessage.includes("PERMISSION_DENIED")) {
    return new AiServiceError(
      "Gemini API authentication failed. Please check your GEMINI_API_KEY in Settings > Secrets.",
      502,
      "INVALID_CONFIG"
    );
  }
  if (status === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return new AiServiceError(
      "Gemini API rate limit or quota was reached. Please wait a moment and try again.",
      429,
      "UPSTREAM_ERROR"
    );
  }
  return new AiServiceError(
    "ONKAR AI could not reach the Gemini service right now. Please try again in a moment.",
    502,
    "UPSTREAM_ERROR"
  );
}
async function invokeActiveProvider(systemInstruction, history, userMessage, preferred = "auto") {
  const order = getProviderOrder(preferred);
  for (const providerId of order) {
    if (providerId === "gemini") {
      const geminiKey = getConfiguredGeminiKey();
      if (!geminiKey) continue;
      try {
        const reply = await generateWithGemini(geminiKey, systemInstruction, history, userMessage);
        return { reply, provider: "gemini" };
      } catch (err) {
        throw mapGeminiError(err);
      }
    }
    if (providerId === "openai") {
      const openAiKey = getConfiguredOpenAiKey();
      if (!openAiKey) continue;
      try {
        const reply = await generateWithOpenAi(openAiKey, systemInstruction, history, userMessage);
        return { reply, provider: "openai" };
      } catch (err) {
        if (err instanceof AiServiceError) throw err;
        throw new AiServiceError(
          "ONKAR AI could not reach the OpenAI service right now. Please try again shortly.",
          502,
          "UPSTREAM_ERROR"
        );
      }
    }
    if (providerId === "ollama") {
      const ollamaUrl = getConfiguredOllamaUrl();
      if (!ollamaUrl) continue;
      try {
        const reply = await generateWithOllama(ollamaUrl, systemInstruction, history, userMessage);
        return { reply, provider: "ollama" };
      } catch (err) {
        if (err instanceof AiServiceError) throw err;
        throw new AiServiceError(
          "ONKAR AI could not reach the configured Ollama server.",
          502,
          "UPSTREAM_ERROR"
        );
      }
    }
  }
  throw new AiServiceError(
    "ONKAR AI is not configured on this server yet. Configure GEMINI_API_KEY (or OPENAI_API_KEY / OLLAMA_URL) in server environment secrets to enable live AI responses.",
    503,
    "NOT_CONFIGURED"
  );
}
async function answerPortfolioQuestion(params) {
  const systemInstruction = buildPortfolioKnowledgePrompt(params.state);
  const preferred = params.state.settings.aiConfig?.preferredProvider || "auto";
  return invokeActiveProvider(systemInstruction, params.history, params.message, preferred);
}
async function explainPortfolioProject(params) {
  const systemInstruction = buildProjectKnowledgePrompt(params.project, params.profile);
  const promptText = buildProjectPresetQuestion(params.mode, params.project.name, params.question);
  const result = await invokeActiveProvider(
    systemInstruction,
    params.history,
    promptText,
    params.preferredProvider || "auto"
  );
  return {
    ...result,
    projectName: params.project.name,
    projectSlug: params.project.slug
  };
}
async function assistWithResume(params) {
  const systemInstruction = buildResumeKnowledgePrompt(params.state);
  const promptText = buildResumePresetQuestion(params.mode, params.question);
  const preferred = params.state.settings.aiConfig?.preferredProvider || "auto";
  const result = await invokeActiveProvider(systemInstruction, params.history, promptText, preferred);
  return {
    ...result,
    mode: params.mode
  };
}
async function assistAdminContent(params) {
  const { systemInstruction, userPrompt } = buildAdminContentPrompt({
    task: params.task,
    inputText: params.inputText,
    contextTitle: params.contextTitle,
    technologies: params.technologies,
    profile: params.state.profile
  });
  const preferred = params.state.settings.aiConfig?.preferredProvider || "auto";
  const result = await invokeActiveProvider(systemInstruction, [], userPrompt, preferred);
  return {
    suggestion: result.reply,
    provider: result.provider,
    task: params.task
  };
}
export {
  AiServiceError,
  answerPortfolioQuestion,
  assistAdminContent,
  assistWithResume,
  explainPortfolioProject,
  getAiProviderStatus
};
