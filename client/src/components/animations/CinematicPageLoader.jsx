import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useMotion } from "./MotionProvider";
import { ANIMATION_EASINGS } from "../../config/animationConfig";

const LOADER_SESSION_KEY = "ob_ultra_loader_seen_v5";

function CinematicPageLoader({
  brandMark = "OB.",
  ownerName = "Onkar Ravindra Birangal",
  subtitle = "Full-Stack Developer"
}) {
  const { animationsEnabled } = useMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    if (window.location.pathname !== "/") return false;
    if (new URLSearchParams(window.location.search).get("autostart") === "1") return false;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    try {
      return !window.sessionStorage.getItem(LOADER_SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible || !animationsEnabled) {
      setVisible(false);
      return;
    }
    try {
      window.sessionStorage.setItem(LOADER_SESSION_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
    const timer = window.setTimeout(() => setVisible(false), 620);
    return () => window.clearTimeout(timer);
  }, [visible, animationsEnabled]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            filter: "blur(6px)",
            transition: { duration: 0.28, ease: ANIMATION_EASINGS.cinematic }
          }}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-[#080B14] text-white pointer-events-none overflow-hidden"
        >
          <div className="pointer-events-none absolute w-96 h-96 rounded-full bg-[#8B5CF6]/20 blur-3xl -top-24 -left-24" />
          <div className="pointer-events-none absolute w-96 h-96 rounded-full bg-[#06B6D4]/15 blur-3xl -bottom-24 -right-24" />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.34, ease: ANIMATION_EASINGS.cinematic }}
            className="relative z-10 flex flex-col items-center gap-3 text-center px-6"
          >
            <span className="font-display text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-[#C4B5FD] to-[#22D3EE] bg-clip-text text-transparent">
              {brandMark}
            </span>
            <p className="font-display text-sm sm:text-base font-semibold tracking-wide text-slate-100">
              {ownerName}
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#22D3EE]/85">
              {subtitle}
            </p>
            <div className="w-40 h-[2px] rounded-full bg-white/15 overflow-hidden mt-1">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.56, ease: ANIMATION_EASINGS.cinematic }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#8B5CF6] via-[#06B6D4] to-[#22D3EE]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export { CinematicPageLoader };
