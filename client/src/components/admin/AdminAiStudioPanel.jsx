import { useState } from "react";
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  Loader2,
  Save,
  Sparkles,
  Wand2
} from "lucide-react";
import { api, ApiError } from "../../services/api";
const TASK_OPTIONS = [
  {
    id: "improve-project",
    label: "Improve Project Description",
    hint: "Sharpen technical clarity and impact while preserving facts."
  },
  {
    id: "generate-summary",
    label: "Generate Professional Summary",
    hint: "Draft a crisp 3\u20134 sentence developer summary from your notes."
  },
  {
    id: "suggest-seo",
    label: "Suggest SEO Title & Meta",
    hint: "Generate an optimized 45\u201360 char title, meta description, and keywords."
  },
  {
    id: "rewrite-professional",
    label: "Rewrite Professionally",
    hint: "Elevate copy tone without inventing metrics or claims."
  },
  {
    id: "suggest-tags",
    label: "Suggest Technology Tags",
    hint: "Extract concise skill/project tags from a description."
  },
  {
    id: "grammar-check",
    label: "Grammar & Polish",
    hint: "Fix grammar, spelling, and phrasing while keeping your wording."
  }
];
function parseSeoSuggestion(text) {
  const titleMatch = text.match(/^Title:\s*(.+)$/im);
  const metaMatch = text.match(/^Meta Description:\s*(.+)$/im);
  const keywordsMatch = text.match(/^Keywords:\s*(.+)$/im);
  return {
    title: titleMatch?.[1]?.trim(),
    metaDescription: metaMatch?.[1]?.trim(),
    keywords: keywordsMatch?.[1]?.trim()
  };
}
function AdminAiStudioPanel({
  profile,
  projects,
  settings,
  aiStatus,
  aiUsageLogs,
  onChanged
}) {
  const [task, setTask] = useState("improve-project");
  const [selectedSource, setSelectedSource] = useState("custom");
  const [contextTitle, setContextTitle] = useState("");
  const [inputText, setInputText] = useState("");
  const [technologiesText, setTechnologiesText] = useState("");
  const [generating, setGenerating] = useState(false);
  const [preview, setPreview] = useState(
    null
  );
  const [assistError, setAssistError] = useState(null);
  const [applyNotice, setApplyNotice] = useState(null);
  const [copied, setCopied] = useState(false);
  const [applying, setApplying] = useState(false);
  const [aiForm, setAiForm] = useState(settings.aiConfig);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configNotice, setConfigNotice] = useState(null);
  const selectedProject = selectedSource.startsWith("project:") ? projects.find((p) => p.id === selectedSource.replace("project:", "")) || null : null;
  const handleLoadSource = (value) => {
    setSelectedSource(value);
    setPreview(null);
    setAssistError(null);
    setApplyNotice(null);
    if (value === "profile-about") {
      setContextTitle(profile.fullName);
      setInputText(profile.aboutIntro);
      setTechnologiesText("Python, Django, FastAPI, React.js, Node.js, MongoDB");
      setTask("rewrite-professional");
      return;
    }
    if (value === "seo-settings") {
      setContextTitle(settings.siteTitle);
      setInputText(`${settings.siteTitle}
${settings.metaDescription}
Keywords: ${settings.seoKeywords}`);
      setTechnologiesText("Python, Django, FastAPI, MERN Stack");
      setTask("suggest-seo");
      return;
    }
    if (value.startsWith("project:")) {
      const proj = projects.find((p) => p.id === value.replace("project:", ""));
      if (proj) {
        setContextTitle(proj.name);
        setInputText(proj.detailedDescription || proj.shortDescription);
        setTechnologiesText(proj.technologies.join(", "));
        setTask("improve-project");
      }
      return;
    }
    setContextTitle("");
    setInputText("");
    setTechnologiesText("");
  };
  const handleGeneratePreview = async (e) => {
    e.preventDefault();
    setAssistError(null);
    setApplyNotice(null);
    setGenerating(true);
    try {
      const technologies = technologiesText.split(",").map((t) => t.trim()).filter(Boolean);
      const res = await api.adminAiAssist({
        task,
        inputText,
        contextTitle,
        technologies
      });
      setPreview(res);
      await onChanged();
    } catch (err) {
      if (err instanceof ApiError) {
        setAssistError(err.message);
      } else {
        setAssistError("Unable to generate AI content suggestion right now.");
      }
    } finally {
      setGenerating(false);
    }
  };
  const handleCopyPreview = () => {
    if (!preview) return;
    navigator.clipboard.writeText(preview.suggestion).catch(() => {
    });
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  const handleApplyToProject = async (field) => {
    if (!selectedProject || !preview) return;
    setApplying(true);
    setApplyNotice(null);
    try {
      await api.updateProject(selectedProject.id, {
        [field]: preview.suggestion
      });
      setApplyNotice(
        `Applied preview to "${selectedProject.name}" (${field === "shortDescription" ? "Short Description" : "Detailed Description"}).`
      );
      await onChanged();
    } catch (err) {
      setAssistError(err instanceof Error ? err.message : "Unable to apply update to project.");
    } finally {
      setApplying(false);
    }
  };
  const handleApplyToProfileAbout = async () => {
    if (!preview) return;
    setApplying(true);
    setApplyNotice(null);
    try {
      await api.updateProfile({ aboutIntro: preview.suggestion });
      setApplyNotice("Applied preview to Profile About Introduction.");
      await onChanged();
    } catch (err) {
      setAssistError(err instanceof Error ? err.message : "Unable to apply update to profile.");
    } finally {
      setApplying(false);
    }
  };
  const handleApplyToSeo = async () => {
    if (!preview) return;
    const parsed = parseSeoSuggestion(preview.suggestion);
    if (!parsed.title && !parsed.metaDescription && !parsed.keywords) {
      setAssistError("Could not detect Title / Meta Description lines in preview. Copy and paste manually.");
      return;
    }
    setApplying(true);
    setApplyNotice(null);
    try {
      await api.updateSettings({
        siteTitle: parsed.title || settings.siteTitle,
        metaDescription: parsed.metaDescription || settings.metaDescription,
        seoKeywords: parsed.keywords || settings.seoKeywords
      });
      setApplyNotice("Applied SEO Title, Meta Description, and Keywords to Site Settings.");
      await onChanged();
    } catch (err) {
      setAssistError(err instanceof Error ? err.message : "Unable to apply SEO settings.");
    } finally {
      setApplying(false);
    }
  };
  const handleSaveAiConfig = async (e) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigNotice(null);
    try {
      await api.updateSettings({ aiConfig: aiForm });
      setConfigNotice("AI assistant configuration saved.");
      await onChanged();
    } catch (err) {
      setConfigNotice(err instanceof Error ? err.message : "Failed to save AI configuration.");
    } finally {
      setSavingConfig(false);
    }
  };
  return <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            AI Studio &amp; Configuration
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
            Draft and polish portfolio copy with mandatory preview-before-apply, configure ONKAR AI
            behavior, and inspect live AI usage logs.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] px-4 py-2.5 text-xs space-y-0.5">
          <p className="text-slate-500 dark:text-slate-400">Active Server AI Provider</p>
          <p className="font-mono font-semibold text-slate-900 dark:text-white">
            {aiStatus.configured ? `${aiStatus.label} (${aiStatus.provider})` : "Not configured in Secrets"}
          </p>
          <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {aiStatus.usedToday} / {aiStatus.dailyLimit} requests today
          </p>
        </div>
      </div>

      {!aiStatus.configured && <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            No server-side AI provider key is currently detected. Configure{" "}
            <code>GEMINI_API_KEY</code> (or <code>OPENAI_API_KEY</code> / <code>OLLAMA_URL</code>) in
            your server environment secrets to activate live AI generation. API keys are never stored
            in the browser or admin forms.
          </p>
        </div>}

      {
    /* 1. Admin-Only AI Content Management Assistant */
  }
      <section className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#8B5CF6]/15 text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center">
            <Wand2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              AI Content Management Assistant
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Generates a preview first — your saved portfolio content is never overwritten automatically.
            </p>
          </div>
        </div>

        <form onSubmit={handleGeneratePreview} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ai-source-select" className="block text-xs font-medium mb-1">
                Load Existing Content (Optional)
              </label>
              <select
    id="ai-source-select"
    value={selectedSource}
    onChange={(e) => handleLoadSource(e.target.value)}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  >
                <option value="custom">Custom Draft Text</option>
                <option value="profile-about">Profile — About Introduction</option>
                <option value="seo-settings">Site Settings — SEO Title &amp; Meta</option>
                {projects.map((p) => <option key={p.id} value={`project:${p.id}`}>
                    Project — {p.name}
                  </option>)}
              </select>
            </div>

            <div>
              <label htmlFor="ai-task-select" className="block text-xs font-medium mb-1">
                Editorial Task
              </label>
              <select
    id="ai-task-select"
    value={task}
    onChange={(e) => setTask(e.target.value)}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  >
                {TASK_OPTIONS.map((opt) => <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>)}
              </select>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {TASK_OPTIONS.find((t) => t.id === task)?.hint}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ai-context-title" className="block text-xs font-medium mb-1">
                Item / Section Title
              </label>
              <input
    id="ai-context-title"
    value={contextTitle}
    onChange={(e) => setContextTitle(e.target.value)}
    placeholder="e.g., EduSphere LMS Pro"
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>
            <div>
              <label htmlFor="ai-tech-context" className="block text-xs font-medium mb-1">
                Technologies (comma-separated)
              </label>
              <input
    id="ai-tech-context"
    value={technologiesText}
    onChange={(e) => setTechnologiesText(e.target.value)}
    placeholder="Python, Django, React.js, PostgreSQL"
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>
          </div>

          <div>
            <label htmlFor="ai-draft-input" className="block text-xs font-medium mb-1">
              Draft / Source Text
            </label>
            <textarea
    id="ai-draft-input"
    rows={4}
    required
    minLength={5}
    value={inputText}
    onChange={(e) => setInputText(e.target.value)}
    placeholder="Paste a project description, bio draft, or SEO notes to improve..."
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          </div>

          <button
    type="submit"
    disabled={generating || inputText.trim().length < 5}
    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] disabled:opacity-50 transition-colors"
  >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{generating ? "Generating Preview..." : "Generate AI Preview"}</span>
          </button>
        </form>

        {assistError && <div
    role="alert"
    className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
  >
            {assistError}
          </div>}

        {applyNotice && <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-700 dark:text-emerald-300">
            {applyNotice}
          </div>}

        {preview && <div className="rounded-xl border border-[#8B5CF6]/40 bg-slate-50 dark:bg-[#0B101D] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#7C3AED] dark:text-[#22D3EE]">
                AI Preview Ready (Review before applying · Provider: {preview.provider})
              </p>
              <button
    type="button"
    onClick={handleCopyPreview}
    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium hover:border-[#8B5CF6]"
  >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy Text"}</span>
              </button>
            </div>

            <div className="text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed bg-white dark:bg-[#141C2E] rounded-lg border border-slate-200 dark:border-white/10 p-4">
              {preview.suggestion}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {selectedProject && <>
                  <button
    type="button"
    disabled={applying}
    onClick={() => void handleApplyToProject("detailedDescription")}
    className="px-3.5 py-2 rounded-lg bg-[#8B5CF6] text-white text-xs font-semibold hover:bg-[#7C3AED] disabled:opacity-50"
  >
                    Apply to {selectedProject.name} (Detailed)
                  </button>
                  <button
    type="button"
    disabled={applying}
    onClick={() => void handleApplyToProject("shortDescription")}
    className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium hover:border-[#8B5CF6] disabled:opacity-50"
  >
                    Apply as Short Description
                  </button>
                </>}
              {(selectedSource === "profile-about" || task === "generate-summary") && <button
    type="button"
    disabled={applying}
    onClick={() => void handleApplyToProfileAbout()}
    className="px-3.5 py-2 rounded-lg bg-[#8B5CF6] text-white text-xs font-semibold hover:bg-[#7C3AED] disabled:opacity-50"
  >
                  Apply to Profile About Bio
                </button>}
              {task === "suggest-seo" && <button
    type="button"
    disabled={applying}
    onClick={() => void handleApplyToSeo()}
    className="px-3.5 py-2 rounded-lg bg-[#8B5CF6] text-white text-xs font-semibold hover:bg-[#7C3AED] disabled:opacity-50"
  >
                  Apply to SEO Site Settings
                </button>}
            </div>
          </div>}
      </section>

      {
    /* 2. Public AI Assistant Settings */
  }
      <form
    onSubmit={handleSaveAiConfig}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-6 space-y-4"
  >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Bot className="w-5 h-5 text-[#8B5CF6]" />
            <div>
              <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                Public AI Assistant Settings
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Control public visibility, provider routing priority, greeting copy, and daily limits.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
    type="checkbox"
    checked={aiForm.enabled}
    onChange={(e) => setAiForm({ ...aiForm, enabled: e.target.checked })}
    className="w-4 h-4 accent-[#8B5CF6]"
  />
            <span>{aiForm.enabled ? "AI Enabled" : "AI Paused"}</span>
          </label>
        </div>

        {configNotice && <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-700 dark:text-emerald-300">
            {configNotice}
          </div>}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="ai-name" className="block text-xs font-medium mb-1">
              Assistant Display Name
            </label>
            <input
    id="ai-name"
    value={aiForm.assistantName}
    onChange={(e) => setAiForm({ ...aiForm, assistantName: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          </div>
          <div>
            <label htmlFor="ai-provider-pref" className="block text-xs font-medium mb-1">
              Preferred Server Provider
            </label>
            <select
    id="ai-provider-pref"
    value={aiForm.preferredProvider}
    onChange={(e) => setAiForm({ ...aiForm, preferredProvider: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  >
              <option value="auto">Auto (Gemini → OpenAI → Ollama)</option>
              <option value="gemini">Google Gemini (Primary)</option>
              <option value="openai">OpenAI (if configured)</option>
              <option value="ollama">Ollama Local LLM (if configured)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ai-turns" className="block text-xs font-medium mb-1">
                Max Turns
              </label>
              <input
    id="ai-turns"
    type="number"
    min={2}
    max={30}
    value={aiForm.maxTurnsPerSession}
    onChange={(e) => setAiForm({ ...aiForm, maxTurnsPerSession: Number(e.target.value) || 12 })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>
            <div>
              <label htmlFor="ai-daily-limit" className="block text-xs font-medium mb-1">
                Daily Limit
              </label>
              <input
    id="ai-daily-limit"
    type="number"
    min={10}
    max={5e3}
    value={aiForm.dailyLimit}
    onChange={(e) => setAiForm({ ...aiForm, dailyLimit: Number(e.target.value) || 120 })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>
          </div>
          <div className="md:col-span-3">
            <label htmlFor="ai-greeting" className="block text-xs font-medium mb-1">
              Welcome Greeting Message
            </label>
            <textarea
    id="ai-greeting"
    rows={2}
    value={aiForm.greeting}
    onChange={(e) => setAiForm({ ...aiForm, greeting: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          </div>
        </div>

        <button
    type="submit"
    disabled={savingConfig}
    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] disabled:opacity-50"
  >
          <Save className="w-4 h-4" />
          <span>{savingConfig ? "Saving..." : "Save AI Settings"}</span>
        </button>
      </form>

      {
    /* 3. Real AI Usage Logs */
  }
      <section className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Recorded AI Request Logs ({aiUsageLogs.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live audit trail of portfolio chat, project explainer, resume assistant, and admin AI calls.
            </p>
          </div>
        </div>

        {aiUsageLogs.length === 0 ? <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
            No AI interactions have been recorded yet. Calls to ONKAR AI, Project Explainer, AI Resume
            Assistant, and Admin AI Studio will appear here automatically.
          </p> : <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-medium">Time</th>
                  <th className="py-2 pr-3 font-medium">Feature</th>
                  <th className="py-2 pr-3 font-medium">Provider</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 pr-3 font-medium">Latency</th>
                  <th className="py-2 font-medium">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                {aiUsageLogs.slice(0, 25).map((log) => <tr key={log.id}>
                    <td className="py-2.5 pr-3 font-mono whitespace-nowrap text-slate-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-slate-900 dark:text-white">
                      {log.feature}
                    </td>
                    <td className="py-2.5 pr-3 font-mono">{log.provider}</td>
                    <td className="py-2.5 pr-3 font-mono">
                      <span
    className={log.success ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}
  >
                        {log.statusCode}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums">{log.latencyMs}ms</td>
                    <td className="py-2.5 text-slate-600 dark:text-[#A1A9BB] max-w-xs truncate">
                      {log.summary || "\u2014"}
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>}
      </section>
    </div>;
}
export {
  AdminAiStudioPanel
};
