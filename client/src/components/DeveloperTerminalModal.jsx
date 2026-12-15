import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Terminal, Trash2, X } from "lucide-react";
import { executeTerminalCommand, TERMINAL_COMMANDS } from "../utils/terminalEngine";
import { modalTransition, useMotion } from "./animations";

const QUICK_COMMANDS = ["whoami", "skills", "projects", "education", "github", "contact", "time"];

export function DeveloperTerminalModal({ open, onClose, profile, projects, skills, education }) {
  const { animationsEnabled } = useMotion();
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([
    {
      id: "welcome",
      command: "whoami",
      lines: executeTerminalCommand("whoami", { profile, projects, skills, education }).lines,
    },
  ]);
  const [cmdHistory, setCmdHistory] = useState(["whoami"]);
  const [historyCursor, setHistoryCursor] = useState(-1);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, open]);

  const runCommand = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const result = executeTerminalCommand(trimmed, { profile, projects, skills, education });
    setCmdHistory((prev) => [...prev.slice(-24), trimmed]);
    setHistoryCursor(-1);
    setInput("");
    if (result.clear) {
      setHistory([]);
      return;
    }
    setHistory((prev) => [
      ...prev.slice(-18),
      { id: `${Date.now()}-${Math.random()}`, command: trimmed, lines: result.lines },
    ]);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = historyCursor < 0 ? cmdHistory.length - 1 : Math.max(0, historyCursor - 1);
      setHistoryCursor(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyCursor < 0) return;
      const nextIdx = historyCursor + 1;
      if (nextIdx >= cmdHistory.length) {
        setHistoryCursor(-1);
        setInput("");
      } else {
        setHistoryCursor(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const match = TERMINAL_COMMANDS.find((c) => c.startsWith(input.trim().toLowerCase()));
      if (match) setInput(match);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={animationsEnabled ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            exit={animationsEnabled ? { opacity: 0 } : undefined}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Interactive Developer Terminal"
            data-testid="developer-terminal-modal"
            variants={animationsEnabled ? modalTransition : undefined}
            initial={animationsEnabled ? "initial" : false}
            animate={animationsEnabled ? "animate" : undefined}
            exit={animationsEnabled ? "exit" : undefined}
            className="relative z-10 w-full max-w-2xl rounded-2xl border border-white/15 bg-[#070A13]/98 text-slate-100 shadow-2xl shadow-black/60 overflow-hidden flex flex-col max-h-[82vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-[#0D1425]">
              <div className="flex items-center gap-2.5 min-w-0">
                <Terminal className="w-4 h-4 text-[#06B6D4] shrink-0" aria-hidden="true" />
                <span className="font-mono text-xs sm:text-sm text-slate-200 truncate">
                  developer@onkar: ~
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  aria-label="Clear terminal output"
                  title="Clear"
                  className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close developer terminal"
                  className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick command strip */}
            <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 border-b border-white/10 bg-[#0A101E]">
              <span className="font-mono text-[11px] text-slate-400 mr-1">Quick run:</span>
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runCommand(cmd)}
                  className="cursor-pointer px-2 py-0.5 rounded-md border border-white/10 bg-white/[0.04] hover:border-[#8B5CF6]/70 hover:text-[#22D3EE] font-mono text-[11px] text-slate-300 transition-colors"
                >
                  {cmd}
                </button>
              ))}
            </div>

            {/* Output */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 font-mono text-xs sm:text-[13px] space-y-3 min-h-[240px]"
            >
              {history.length === 0 ? (
                <p className="text-slate-400">
                  Terminal cleared. Type <span className="text-[#06B6D4]">help</span> to view available commands.
                </p>
              ) : (
                history.map((entry) => (
                  <div key={entry.id} className="space-y-1">
                    <p className="text-slate-300">
                      <span className="text-[#8B5CF6]">developer@onkar</span>
                      <span className="text-slate-500">:~$ </span>
                      <span className="text-white">{entry.command}</span>
                    </p>
                    <div className="pl-3 border-l border-white/10 space-y-0.5 text-slate-300">
                      {entry.lines.map((line, i) => (
                        <p key={`${entry.id}-${i}`} className="whitespace-pre-wrap break-words leading-relaxed">
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(input);
              }}
              className="flex items-center gap-2 px-4 py-3 border-t border-white/10 bg-[#0D1425]"
            >
              <span className="font-mono text-xs text-[#06B6D4] shrink-0">developer@onkar:~$</span>
              <label htmlFor="developer-terminal-input" className="sr-only">
                Enter terminal command
              </label>
              <input
                ref={inputRef}
                id="developer-terminal-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type help, skills, projects, contact..."
                autoComplete="off"
                spellCheck={false}
                className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer px-3 py-1.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-mono text-xs font-semibold transition-colors shrink-0"
              >
                Run
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default DeveloperTerminalModal;
