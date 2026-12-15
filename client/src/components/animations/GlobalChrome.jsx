import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ArrowUp, Check, Copy } from "lucide-react";
import { useMotion } from "./MotionProvider";
import { computeProgressRingOffset, MOTION_EASE } from "./motionConfig";
import { smoothScrollTo } from "./SmoothScrollProvider";
function ScrollProgressBar() {
  const { animationsEnabled } = useMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 1e-3
  });
  if (!animationsEnabled) return null;
  return <motion.div
    aria-hidden="true"
    style={{ scaleX }}
    className="fixed top-0 left-0 right-0 h-[2.5px] origin-left z-[60] pointer-events-none bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#22D3EE]"
  />;
}
function FloatingBackToTop() {
  const { animationsEnabled } = useMotion();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(y > 520);
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const { circumference, dashOffset } = computeProgressRingOffset(progress, 19);
  return <AnimatePresence>
      {visible && <motion.button
    type="button"
    onClick={() => smoothScrollTo(0)}
    aria-label="Back to top"
    initial={animationsEnabled ? { opacity: 0, y: 16, scale: 0.9 } : false}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={animationsEnabled ? { opacity: 0, y: 12, scale: 0.9 } : void 0}
    whileHover={animationsEnabled ? { y: -3, scale: 1.05 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.94 } : void 0}
    transition={{ duration: 0.22, ease: MOTION_EASE.cinematic }}
    className="cursor-pointer fixed bottom-6 left-5 z-40 w-11 h-11 rounded-full bg-white/95 dark:bg-[#101625]/95 backdrop-blur-md text-slate-800 dark:text-white shadow-lg shadow-slate-900/10 dark:shadow-black/40 border border-slate-200 dark:border-white/15 flex items-center justify-center hover:border-[#8B5CF6] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6]"
  >
          <svg
    aria-hidden="true"
    viewBox="0 0 44 44"
    className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
  >
            <circle
    cx="22"
    cy="22"
    r="19"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    className="text-slate-200/80 dark:text-white/10"
  />
            <circle
    cx="22"
    cy="22"
    r="19"
    fill="none"
    stroke="url(#v7BackToTopRing)"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeDasharray={circumference}
    strokeDashoffset={dashOffset}
  />
            <defs>
              <linearGradient id="v7BackToTopRing" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
            </defs>
          </svg>
          <ArrowUp className="relative z-10 w-4 h-4" />
        </motion.button>}
    </AnimatePresence>;
}
function SectionDivider() {
  const { animationsEnabled } = useMotion();
  return <div
    aria-hidden="true"
    className="relative w-full h-px bg-gradient-to-r from-transparent via-slate-300/75 dark:via-white/12 to-transparent overflow-hidden"
  >
      {animationsEnabled && <span className="block h-full w-1/4 bg-gradient-to-r from-transparent via-[#8B5CF6]/70 dark:via-[#22D3EE]/70 to-transparent animate-section-beam" />}
    </div>;
}
function SectionBackdropAccent({
  variant = "violet"
}) {
  const { animationsEnabled } = useMotion();
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/45 dark:via-[#22D3EE]/35 to-transparent overflow-hidden">
        {animationsEnabled && <span className="block h-full w-1/4 bg-gradient-to-r from-transparent via-[#22D3EE]/85 to-transparent animate-section-beam" />}
      </div>

      {variant === "violet" && <div
    className={`absolute -top-24 left-1/4 w-[420px] h-[220px] opacity-28 dark:opacity-42 ${animationsEnabled ? "animate-aurora-drift" : ""}`}
    style={{
      background: "radial-gradient(ellipse at 50% 0%, rgba(139, 92, 246, 0.2) 0%, transparent 72%)"
    }}
  />}

      {variant === "cyan" && <div
    className={`absolute -top-24 right-1/4 w-[420px] h-[220px] opacity-28 dark:opacity-42 ${animationsEnabled ? "animate-aurora-drift-reverse" : ""}`}
    style={{
      background: "radial-gradient(ellipse at 50% 0%, rgba(6, 182, 212, 0.2) 0%, transparent 72%)"
    }}
  />}

      {variant === "dual" && <>
          <div
    className={`absolute -top-24 left-10 w-[340px] h-[200px] opacity-24 dark:opacity-38 ${animationsEnabled ? "animate-aurora-drift" : ""}`}
    style={{
      background: "radial-gradient(ellipse at 30% 0%, rgba(139, 92, 246, 0.2) 0%, transparent 72%)"
    }}
  />
          <div
    className={`absolute -top-24 right-10 w-[340px] h-[200px] opacity-24 dark:opacity-38 ${animationsEnabled ? "animate-aurora-drift-reverse" : ""}`}
    style={{
      background: "radial-gradient(ellipse at 70% 0%, rgba(34, 211, 238, 0.18) 0%, transparent 72%)"
    }}
  />
        </>}
    </div>;
}
function EditorialMarqueeRibbon({
  items,
  reverse = false
}) {
  const { animationsEnabled } = useMotion();
  const track = [...items, ...items];
  return <div
    aria-hidden="true"
    className="relative overflow-hidden border-y border-slate-200/80 dark:border-white/10 bg-white/65 dark:bg-[#0B1020]/75 py-3 select-none"
  >
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-[#F8FAFC] dark:from-[#070A13] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-[#F8FAFC] dark:from-[#070A13] to-transparent" />

      <div
    className={`flex w-max items-center gap-8 px-4 ${animationsEnabled ? reverse ? "animate-marquee-reverse" : "animate-marquee" : ""}`}
  >
        {track.map((item, idx) => <span
    key={`${item}-${idx}`}
    className="inline-flex items-center gap-8 font-mono text-xs tracking-wide text-slate-600 dark:text-slate-300/90 whitespace-nowrap"
  >
            <span>{item}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] opacity-75" />
          </span>)}
      </div>
    </div>;
}
function CopyFeedbackButton({
  text,
  label,
  className = ""
}) {
  const { animationsEnabled } = useMotion();
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard?.writeText(text).catch(() => {
    });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.92 } : void 0}
    onClick={handleCopy}
    aria-label={copied ? `${label} copied` : `Copy ${label}`}
    className={className || "cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-[#0D1322] text-xs font-mono text-slate-600 dark:text-slate-300 hover:border-[#8B5CF6] hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors shrink-0"}
  >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? <motion.span
    key="copied"
    initial={animationsEnabled ? { opacity: 0, scale: 0.7 } : false}
    animate={{ opacity: 1, scale: 1 }}
    exit={animationsEnabled ? { opacity: 0, scale: 0.7 } : void 0}
    transition={{ duration: 0.16 }}
    className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"
  >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Copied</span>
          </motion.span> : <motion.span
    key="copy"
    initial={animationsEnabled ? { opacity: 0, scale: 0.7 } : false}
    animate={{ opacity: 1, scale: 1 }}
    exit={animationsEnabled ? { opacity: 0, scale: 0.7 } : void 0}
    transition={{ duration: 0.16 }}
    className="inline-flex items-center gap-1"
  >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Copy</span>
          </motion.span>}
      </AnimatePresence>
    </motion.button>;
}
const SPARK_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];
function CelebrationSparkBurst() {
  const { animationsEnabled } = useMotion();
  if (!animationsEnabled) return null;
  return <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 flex items-center justify-center"
  >
      {SPARK_ANGLES.map((deg, idx) => {
    const rad = deg * Math.PI / 180;
    const dist = idx % 2 === 0 ? 44 : 34;
    const tx = Math.cos(rad) * dist;
    const ty = Math.sin(rad) * dist;
    return <motion.span
      key={deg}
      initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      animate={{ opacity: 0, x: tx, y: ty, scale: 0.25 }}
      transition={{ duration: 0.72, ease: MOTION_EASE.expoOut }}
      className={`absolute w-1.5 h-1.5 rounded-full ${idx % 2 === 0 ? "bg-[#22D3EE]" : "bg-[#8B5CF6]"}`}
    />;
  })}
    </span>;
}
export {
  CelebrationSparkBurst,
  CopyFeedbackButton,
  EditorialMarqueeRibbon,
  FloatingBackToTop,
  ScrollProgressBar,
  SectionBackdropAccent,
  SectionDivider
};
