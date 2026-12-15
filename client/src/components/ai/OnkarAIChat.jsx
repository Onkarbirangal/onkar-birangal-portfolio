import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  Bot,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X
} from "lucide-react";
import { api, ApiError } from "../../services/api";
import { usePortfolio } from "../../context/PortfolioContext";
import { answerPortfolioFaq } from "../../utils/portfolioFaq";
import { MOTION_EASE, modalTransition, useMotion } from "../animations";
const SESSION_STORAGE_KEY = "onkar_ai_chat_history_v1";
const SUGGESTED_QUESTIONS = [
  "Tell me about Onkar.",
  "Show Onkar's projects.",
  "What technologies does Onkar use?",
  "How can I contact Onkar?",
  "Show GitHub profile."
];
function loadSessionHistory() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (m) => Boolean(m) && typeof m.id === "string" && (m.role === "user" || m.role === "assistant") && typeof m.content === "string"
    ).slice(-20);
  } catch {
    return [];
  }
}
function OnkarAIChat() {
  const location = useLocation();
  const { data: portfolioData } = usePortfolio();
  const { animationsEnabled } = useMotion();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => loadSessionHistory());
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastPrompt, setLastPrompt] = useState(null);
  const [statusChecked, setStatusChecked] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(true);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [assistantName, setAssistantName] = useState("ONKAR AI");
  const [greeting, setGreeting] = useState(
    "Hi! I am ONKAR AI. Ask me anything about Onkar Ravindra Birangal\u2019s Python, Django, FastAPI & MERN projects, technical skills, education, or contact information."
  );
  const [maxTurns, setMaxTurns] = useState(12);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const isAdminRoute = location.pathname.startsWith("/admin");
  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(messages.slice(-20)));
    } catch {
    }
  }, [messages]);
  useEffect(() => {
    if (isAdminRoute || statusChecked) return;
    let active = true;
    api.getAiStatus().then((res) => {
      if (active) {
        setAiConfigured(res.configured);
        setAiEnabled(res.enabled);
        if (res.assistantName) setAssistantName(res.assistantName);
        if (res.greeting) setGreeting(res.greeting);
        if (res.maxTurnsPerSession) setMaxTurns(res.maxTurnsPerSession);
        setStatusChecked(true);
      }
    }).catch(() => {
      if (active) setStatusChecked(true);
    });
    return () => {
      active = false;
    };
  }, [isAdminRoute, statusChecked]);
  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [open]);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: animationsEnabled ? "smooth" : "auto"
      });
    }
  }, [messages, loading, open, animationsEnabled]);
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);
  if (isAdminRoute || !aiEnabled) return null;
  const sendMessage = async (text, isRetry = false) => {
    const trimmed = text.trim();
    if (trimmed.length < 2 || loading) return;
    setError(null);
    setLastPrompt(trimmed);
    const historyForApi = messages.slice(-maxTurns).map((m) => ({
      role: m.role,
      content: m.content
    }));
    if (!isRetry) {
      const userMsg = {
        id: `user-${Date.now()}`,
        role: "user",
        content: trimmed
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
    }
    if (!aiConfigured) {
      const reply = answerPortfolioFaq(trimmed, portfolioData);
      setMessages((prev) => [
        ...prev,
        {
          id: `faq-${Date.now()}`,
          role: "assistant",
          content: reply,
          mode: "local-faq"
        }
      ]);
      setLastPrompt(null);
      return;
    }
    setLoading(true);
    try {
      const res = await api.sendAiChat({
        message: trimmed,
        history: historyForApi
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          content: res.reply,
          mode: "live-ai"
        }
      ]);
      setAiConfigured(true);
      setLastPrompt(null);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 502 || err.status === 503)) {
        setAiConfigured(false);
        const fallbackReply = answerPortfolioFaq(trimmed, portfolioData);
        setMessages((prev) => [
          ...prev,
          {
            id: `faq-${Date.now()}`,
            role: "assistant",
            content: `${fallbackReply}\n\n(Answered via Local Portfolio FAQ Mode because the external AI service is currently unavailable.)`,
            mode: "local-faq"
          }
        ]);
        setLastPrompt(null);
      } else if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to reach ONKAR AI right now. Please try again in a moment.");
      }
    } finally {
      setLoading(false);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    void sendMessage(input);
  };
  const handleClear = () => {
    setMessages([]);
    setError(null);
    setLastPrompt(null);
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
    }
  };
  return <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 sm:right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && <motion.section
    role="dialog"
    aria-label="ONKAR AI Portfolio Assistant"
    data-testid="onkar-ai-dialog"
    variants={animationsEnabled ? modalTransition : void 0}
    initial={animationsEnabled ? "initial" : false}
    animate={animationsEnabled ? "animate" : void 0}
    exit={animationsEnabled ? "exit" : void 0}
    className="mb-3 w-[calc(100vw-2rem)] sm:w-[395px] h-[min(560px,76vh)] rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#111B30] shadow-2xl flex flex-col overflow-hidden"
  >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1425] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8B5CF6] via-[#3B82F6] to-[#06B6D4] flex items-center justify-center text-white shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-bold text-slate-950 dark:text-[#F8FAFC] tracking-tight truncate">
                    {assistantName}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-[#94A3B8] truncate">
                    {aiConfigured ? "Live AI Assistant · Verified Portfolio Data" : "Local Portfolio FAQ Assistant (No External AI Key)"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && <button
    type="button"
    onClick={handleClear}
    aria-label="Clear chat history"
    title="Clear chat"
    className="cursor-pointer inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
  >
                    <Trash2 className="w-4 h-4" />
                  </button>}
                <button
    type="button"
    onClick={() => setOpen(false)}
    aria-label="Close ONKAR AI chat"
    className="cursor-pointer inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
  >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Thread */}
            <div
    ref={scrollRef}
    className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-[#070A13]/85"
  >
              {!aiConfigured && <div
    role="status"
    className="rounded-xl border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200"
  >
                  <AlertCircle className="w-4 h-4 text-[#06B6D4] shrink-0 mt-0.5" />
                  <p>
                    <strong>Local Portfolio FAQ Mode:</strong> No external AI API key is configured,
                    so replies come directly from Onkar&apos;s verified portfolio records.
                  </p>
                </div>}

              {messages.length === 0 ? <div className="space-y-4">
                  <motion.div
    initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.28, ease: MOTION_EASE.cinematic }}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
  >
                    {greeting}
                  </motion.div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Suggested questions
                    </p>
                    <div className="flex flex-col gap-2">
                      {SUGGESTED_QUESTIONS.map((q, idx) => <motion.button
    key={q}
    type="button"
    disabled={loading}
    initial={animationsEnabled ? { opacity: 0, x: -8 } : false}
    animate={{ opacity: 1, x: 0 }}
    transition={{
      duration: 0.24,
      delay: 0.04 + idx * 0.04,
      ease: MOTION_EASE.cinematic
    }}
    whileHover={animationsEnabled ? { x: 2 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.98 } : void 0}
    onClick={() => void sendMessage(q)}
    className="cursor-pointer text-left px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] text-xs text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
  >
                          {q}
                        </motion.button>)}
                    </div>
                  </div>
                </div> : messages.map((msg) => <motion.div
    key={msg.id}
    initial={animationsEnabled ? { opacity: 0, y: 10, scale: 0.98 } : false}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.24, ease: MOTION_EASE.cinematic }}
    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
  >
                    <div
    className={`max-w-[86%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${msg.role === "user" ? "bg-[#8B5CF6] text-white" : "bg-white dark:bg-[#141C2E] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100"}`}
  >
                      {msg.content}
                    </div>
                  </motion.div>)}

              <AnimatePresence>
                {loading && <motion.div
    key="ai-typing"
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -4 }}
    className="flex justify-start"
    aria-live="polite"
    aria-label="ONKAR AI is typing"
  >
                    <div className="rounded-xl px-4 py-3 bg-white dark:bg-[#141C2E] border border-slate-200 dark:border-white/10 inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6] animate-ai-dot-1" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1] animate-ai-dot-2" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#06B6D4] animate-ai-dot-3" />
                    </div>
                  </motion.div>}

                {error && <motion.div
    key="ai-error"
    role="alert"
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0 }}
    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 flex items-start justify-between gap-2 text-xs text-rose-700 dark:text-rose-300"
  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <p>{error}</p>
                    </div>
                    {lastPrompt && <button
    type="button"
    onClick={() => void sendMessage(lastPrompt, true)}
    className="cursor-pointer inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/15 hover:bg-rose-500/25 font-medium shrink-0 transition-colors"
  >
                        <RotateCcw className="w-3 h-3" />
                        <span>Retry</span>
                      </button>}
                  </motion.div>}
              </AnimatePresence>
            </div>

            {
    /* Input Form */
  }
            <form
    onSubmit={handleSubmit}
    className="p-3 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] flex items-center gap-2"
  >
              <label htmlFor="onkar-ai-input" className="sr-only">
                Ask ONKAR AI a question
              </label>
              <input
    ref={inputRef}
    id="onkar-ai-input"
    type="text"
    value={input}
    onChange={(e) => setInput(e.target.value)}
    disabled={loading}
    maxLength={800}
    placeholder="Ask about skills, Python, projects..."
    className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322] text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all"
  />
              <motion.button
    type="submit"
    whileTap={animationsEnabled ? { scale: 0.92 } : void 0}
    disabled={loading || input.trim().length < 2}
    aria-label="Send message to ONKAR AI"
    className="cursor-pointer inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#8B5CF6] text-white hover:bg-[#7C3AED] disabled:opacity-50 transition-colors shrink-0"
  >
                <Send className="w-4 h-4" />
              </motion.button>
            </form>
          </motion.section>}
      </AnimatePresence>

      {
    /* Floating Toggle Button with active ambient halo */
  }
      <div className="relative inline-flex items-center justify-center">
        {animationsEnabled && !open && <span
    aria-hidden="true"
    className="pointer-events-none absolute -inset-1.5 rounded-full border border-[#8B5CF6]/55 dark:border-[#22D3EE]/55 animate-ai-halo"
  />}
        <motion.button
    type="button"
    whileHover={animationsEnabled ? { scale: 1.04, y: -2 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.96 } : void 0}
    onClick={() => setOpen((prev) => !prev)}
    aria-label={open ? "Close ONKAR AI assistant" : "Open ONKAR AI assistant"}
    aria-expanded={open}
    className="relative z-10 cursor-pointer inline-flex items-center justify-center gap-2.5 p-3.5 sm:px-4 sm:py-3 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white text-sm font-semibold shadow-lg shadow-[#8B5CF6]/30 hover:shadow-[#8B5CF6]/45 transition-shadow"
  >
          {open ? <>
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Close</span>
            </> : <>
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">{assistantName}</span>
              <MessageSquare className="hidden sm:block w-4 h-4 opacity-90" />
            </>}
        </motion.button>
      </div>
    </div>;
}
export {
  OnkarAIChat
};
