import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  Cpu,
  Layers,
  ListChecks,
  RotateCcw,
  Send,
  Sparkles,
  Wrench,
  X
} from "lucide-react";
import { api, ApiError } from "../../services/api";
const PRESET_ACTIONS = [
  {
    mode: "overview",
    label: "How it works",
    promptLabel: "How does this project work and what problem does it solve?",
    icon: Sparkles
  },
  {
    mode: "architecture",
    label: "Architecture",
    promptLabel: "Explain the system architecture and data flow.",
    icon: Layers
  },
  {
    mode: "technologies",
    label: "Tech Stack",
    promptLabel: "Break down the technologies and why each is used.",
    icon: Wrench
  },
  {
    mode: "features",
    label: "Key Features",
    promptLabel: "Summarize the main features, challenges, and solutions.",
    icon: ListChecks
  }
];
function ProjectExplainerPanel({
  project,
  compact = false
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);
  useEffect(() => {
    setMessages([]);
    setInput("");
    setError(null);
  }, [project.slug]);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);
  const runExplanation = async (mode, displayPrompt, customQuestion) => {
    if (loading) return;
    setError(null);
    const historyForApi = messages.slice(-8).map((m) => ({
      role: m.role,
      content: m.content
    }));
    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: displayPrompt
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    try {
      const res = await api.explainProject({
        slug: project.slug,
        mode,
        question: customQuestion,
        history: historyForApi
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: res.reply
        }
      ]);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to reach the AI Project Explainer right now. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (trimmed.length < 2 || loading) return;
    setInput("");
    void runExplanation("custom", trimmed, trimmed);
  };
  return <div className="flex flex-col h-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
          <Cpu className="w-3.5 h-3.5 text-[#8B5CF6] dark:text-[#22D3EE]" aria-hidden="true" />
          <span>Grounded in {project.name} · {project.technologies.slice(0, 4).join(" \xB7 ")}</span>
        </div>
        {messages.length > 0 && <button
    type="button"
    onClick={() => {
      setMessages([]);
      setError(null);
    }}
    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
  >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>}
      </div>

      {
    /* Quick technical presets */
  }
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {PRESET_ACTIONS.map((preset) => {
    const Icon = preset.icon;
    return <button
      key={preset.mode}
      type="button"
      disabled={loading}
      onClick={() => void runExplanation(preset.mode, preset.promptLabel)}
      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1322] text-xs font-medium text-slate-800 dark:text-slate-100 hover:border-[#8B5CF6] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] disabled:opacity-50 transition-colors whitespace-nowrap"
    >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{preset.label}</span>
            </button>;
  })}
      </div>

      {
    /* Conversation output */
  }
      <div
    ref={scrollRef}
    className={`rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#0A0F1D] p-4 overflow-y-auto space-y-3 ${compact ? "min-h-[220px] max-h-[340px]" : "min-h-[200px] max-h-[380px]"}`}
  >
        {messages.length === 0 && !loading ? <div className="h-full flex flex-col items-center justify-center text-center py-6 px-4 space-y-2">
            <Sparkles className="w-5 h-5 text-[#8B5CF6] dark:text-[#22D3EE]" aria-hidden="true" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              Explore {project.name} with ONKAR AI
            </p>
            <p className="text-xs text-slate-500 dark:text-[#A1A9BB] max-w-md leading-relaxed">
              Choose a quick prompt above or ask any technical question about its architecture,
              stack ({project.technologies.slice(0, 3).join(", ")}), features, or engineering decisions.
            </p>
          </div> : messages.map((msg) => <div
    key={msg.id}
    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
  >
              <div
    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${msg.role === "user" ? "bg-[#8B5CF6] text-white" : "bg-white dark:bg-[#141C2E] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100"}`}
  >
                {msg.content}
              </div>
            </div>)}

        {loading && <div className="flex justify-start" aria-live="polite" aria-label="ONKAR AI is thinking">
            <div className="rounded-xl px-4 py-3 bg-white dark:bg-[#141C2E] border border-slate-200 dark:border-white/10 inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6] animate-ai-dot-1" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1] animate-ai-dot-2" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#06B6D4] animate-ai-dot-3" />
            </div>
          </div>}
      </div>

      {error && <div
    role="alert"
    className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200"
  >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>}

      {
    /* Custom technical question input */
  }
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <label htmlFor={`explainer-input-${project.slug}`} className="sr-only">
          Ask a technical question about {project.name}
        </label>
        <input
    id={`explainer-input-${project.slug}`}
    type="text"
    value={input}
    onChange={(e) => setInput(e.target.value)}
    disabled={loading}
    placeholder={`Ask a technical question about ${project.name}...`}
    maxLength={600}
    className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0D1322] text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#8B5CF6]"
  />
        <button
    type="submit"
    disabled={loading || input.trim().length < 2}
    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] disabled:opacity-50 transition-colors shrink-0"
  >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Ask AI</span>
        </button>
      </form>
    </div>;
}
function ProjectExplainerModal({
  project,
  onClose
}) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);
  return <AnimatePresence>
      {project && <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.18 }}
    onClick={onClose}
    className="fixed inset-0 z-[60] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
  >
          <motion.div
    role="dialog"
    aria-modal="true"
    aria-labelledby="project-explainer-title"
    initial={{ opacity: 0, y: 16, scale: 0.97 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: 12, scale: 0.97 }}
    transition={{ duration: 0.22 }}
    onClick={(e) => e.stopPropagation()}
    className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141C2E] shadow-2xl overflow-hidden"
  >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#7C3AED] dark:text-[#22D3EE]">
                  ONKAR AI · Project Explainer
                </p>
                <h2
    id="project-explainer-title"
    className="font-display text-lg font-bold text-slate-950 dark:text-white truncate"
  >
                  {project.name}
                </h2>
              </div>
              <button
    type="button"
    onClick={onClose}
    aria-label="Close AI Project Explainer"
    className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:border-[#8B5CF6] transition-colors shrink-0"
  >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5">
              <ProjectExplainerPanel project={project} compact />
            </div>
          </motion.div>
        </motion.div>}
    </AnimatePresence>;
}
export {
  ProjectExplainerModal,
  ProjectExplainerPanel
};
