import { useEffect, useState } from "react";
import {
  AlertCircle,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Loader2,
  Send,
  Sparkles
} from "lucide-react";
import { api, ApiError } from "../../services/api";
const PRESET_ACTIONS = [
  { mode: "summary", label: "Summarize Resume" },
  { mode: "skills", label: "Explain Technical Stack" },
  { mode: "intro", label: "Recruiter Introduction" },
  { mode: "projects", label: "Key Projects Guide" }
];
function ResumeAssistantCard() {
  const [expanded, setExpanded] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiConfigured, setAiConfigured] = useState(true);
  const [activeLabel, setActiveLabel] = useState(null);
  const [reply, setReply] = useState(null);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    let mounted = true;
    api.getAiStatus().then((res) => {
      if (!mounted) return;
      setAiEnabled(res.enabled);
      setAiConfigured(res.configured);
    }).catch(() => {
    });
    return () => {
      mounted = false;
    };
  }, []);
  if (!aiEnabled) return null;
  const runAssist = async (mode, customQuestion, label) => {
    setLoading(true);
    setError(null);
    setActiveLabel(label || "Recruiter Question");
    try {
      const res = await api.assistResume({
        mode,
        question: customQuestion
      });
      setReply(res.reply);
      setAiConfigured(true);
      if (mode === "custom") {
        setQuestion("");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 503 || err.status === 502) setAiConfigured(false);
        setError(err.message);
      } else {
        setError("Unable to reach the AI Resume Assistant right now. Please try again shortly.");
      }
    } finally {
      setLoading(false);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (trimmed.length < 2 || loading) return;
    void runAssist("custom", trimmed, `Q: ${trimmed}`);
  };
  return <div className="rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141C2E] overflow-hidden print:hidden">
      <button
    type="button"
    onClick={() => setExpanded((prev) => !prev)}
    aria-expanded={expanded}
    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors"
  >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#8B5CF6]/15 text-[#7C3AED] dark:text-[#22D3EE] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white flex items-center gap-2">
              <span>AI Resume Assistant</span>
              <span className="text-[11px] font-mono font-normal text-slate-500 dark:text-slate-400">
                For Recruiters &amp; Hiring Managers
              </span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#A1A9BB] truncate">
              Generate instant resume summaries, stack breakdowns, or ask questions grounded in verified public records.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#7C3AED] dark:text-[#22D3EE] shrink-0">
          <span>{expanded ? "Hide" : "Open"}</span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {expanded && <div className="px-6 pb-6 pt-2 border-t border-slate-200/80 dark:border-white/10 space-y-4">
          {!aiConfigured && <div
    role="status"
    className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200"
  >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                Live AI resume insights require a server-side <code>GEMINI_API_KEY</code> (or{" "}
                <code>OPENAI_API_KEY</code> / <code>OLLAMA_URL</code>). The structured resume and PDF
                download above remain fully available.
              </p>
            </div>}

          <div className="flex flex-wrap gap-2">
            {PRESET_ACTIONS.map((action) => <button
    key={action.mode}
    type="button"
    disabled={loading}
    onClick={() => void runAssist(action.mode, void 0, action.label)}
    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322] text-xs font-medium text-slate-800 dark:text-slate-100 hover:border-[#8B5CF6] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] disabled:opacity-50 transition-colors"
  >
                <Briefcase className="w-3.5 h-3.5" />
                <span>{action.label}</span>
              </button>)}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
            <label htmlFor="resume-ai-question" className="sr-only">
              Ask a recruiter question about Onkar&apos;s resume
            </label>
            <input
    id="resume-ai-question"
    type="text"
    value={question}
    onChange={(e) => setQuestion(e.target.value)}
    disabled={loading}
    maxLength={600}
    placeholder="Ask e.g. 'Which Python & Django projects are live right now?'"
    className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322] text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#8B5CF6]"
  />
            <button
    type="submit"
    disabled={loading || question.trim().length < 2}
    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] disabled:opacity-50 transition-colors shrink-0"
  >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Ask Resume AI</span>
            </button>
          </form>

          {error && <div
    role="alert"
    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2"
  >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>}

          {reply && <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B101D] p-4 space-y-2">
              {activeLabel && <p className="text-xs font-mono text-[#7C3AED] dark:text-[#22D3EE]">{activeLabel}</p>}
              <div className="text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed">
                {reply}
              </div>
            </div>}
        </div>}
    </div>;
}
export {
  ResumeAssistantCard
};
