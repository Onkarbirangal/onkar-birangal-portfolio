import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { useMotion } from "./MotionProvider";
import {
  MOTION_EASE,
  scaleMotionDuration,
  scrambleTextAtProgress,
  splitTextForLetterReveal,
  VIEWPORT_ONCE
} from "./motionConfig";
function TextReveal({
  text,
  mode = "words",
  as = "h2",
  className = "",
  delay = 0,
  immediate = false,
  highlightWords = []
}) {
  const { animationsEnabled, motionIntensity } = useMotion();
  const [display, setDisplay] = useState(text);
  const scrambleRef = useRef(null);
  const decodedRef = useRef(false);
  const highlightSet = useMemo(
    () => new Set(highlightWords.map((w) => w.toLowerCase().replace(/[^a-z0-9]/gi, ""))),
    [highlightWords]
  );
  useEffect(() => {
    if (mode !== "scramble") return;
    if (!animationsEnabled) {
      setDisplay(text);
      return;
    }
    const el = scrambleRef.current;
    if (!el || decodedRef.current) return;
    let rafId = 0;
    const runDecode = () => {
      if (decodedRef.current) return;
      decodedRef.current = true;
      const start = performance.now();
      const durationMs = Math.round(scaleMotionDuration("standard", motionIntensity) * 1e3);
      const step = (now) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / Math.max(240, durationMs));
        const eased = 1 - Math.pow(1 - progress, 2.4);
        setDisplay(scrambleTextAtProgress(text, eased, Math.floor(elapsed / 42)));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setDisplay(text);
        }
      };
      rafId = window.requestAnimationFrame(step);
    };
    if (immediate) {
      runDecode();
      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          runDecode();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [animationsEnabled, immediate, mode, motionIntensity, text]);
  if (mode === "scramble") {
    const ScrambleTag = as === "span" ? "span" : "p";
    return <ScrambleTag ref={scrambleRef} className={className} aria-label={text}>
        {animationsEnabled ? display : text}
      </ScrambleTag>;
  }
  const HeadingTag = as;
  if (!animationsEnabled) {
    if ((mode === "letters" || mode === "words") && highlightSet.size > 0) {
      const words2 = splitTextForLetterReveal(text);
      return <HeadingTag className={className}>
          {words2.map((w, idx) => <span
        key={`${w.word}-${idx}`}
        className={highlightSet.has(w.normalized) ? "bg-gradient-to-r from-[#8B5CF6] via-[#3B82F6] to-[#06B6D4] bg-clip-text text-transparent" : void 0}
      >
              {w.word}
              {idx < words2.length - 1 ? " " : ""}
            </span>)}
        </HeadingTag>;
    }
    return <HeadingTag className={className}>{text}</HeadingTag>;
  }
  if (mode === "letters") {
    const words2 = splitTextForLetterReveal(text);
    const charStep = motionIntensity === "high" ? 0.014 : motionIntensity === "low" ? 0.024 : 0.018;
    const duration2 = scaleMotionDuration("standard", motionIntensity);
    return <HeadingTag className={className} aria-label={text}>
        {words2.map((wordObj, wordIdx) => {
      const isHighlight = highlightSet.has(wordObj.normalized);
      return <span key={`${wordObj.word}-${wordIdx}`} aria-hidden="true">
            <span className="inline-block whitespace-nowrap">
              {wordObj.letters.map((letter) => <span
        key={`${wordIdx}-${letter.index}`}
        className="inline-block overflow-hidden align-bottom pb-[0.06em]"
      >
                  <motion.span
        className={`inline-block ${isHighlight ? "bg-gradient-to-r from-[#8B5CF6] via-[#3B82F6] to-[#06B6D4] bg-clip-text text-transparent animate-live-gradient" : ""}`}
        initial={{ y: "112%", opacity: 0, rotateX: 28 }}
        {...immediate ? { animate: { y: "0%", opacity: 1, rotateX: 0 } } : {
          whileInView: { y: "0%", opacity: 1, rotateX: 0 },
          viewport: VIEWPORT_ONCE
        }}
        transition={{
          duration: duration2,
          delay: delay + Math.min(letter.index * charStep, 0.52),
          ease: MOTION_EASE.cinematic
        }}
      >
                    {letter.char}
                  </motion.span>
                </span>)}
            </span>
            {wordIdx < words2.length - 1 ? " " : ""}
          </span>;
    })}
      </HeadingTag>;
  }
  const words = splitTextForLetterReveal(text);
  const duration = scaleMotionDuration("standard", motionIntensity);
  return <HeadingTag className={className} aria-label={text}>
      {words.map((wordObj, idx) => {
    const isHighlight = highlightSet.has(wordObj.normalized);
    return <span key={`${wordObj.word}-${idx}`} aria-hidden="true">
          <span className="inline-block overflow-hidden align-bottom pb-[0.08em]">
            <motion.span
      className={`inline-block ${isHighlight ? "bg-gradient-to-r from-[#8B5CF6] via-[#3B82F6] to-[#06B6D4] bg-clip-text text-transparent animate-live-gradient drop-shadow-[0_2px_14px_rgba(139,92,246,0.25)]" : ""}`}
      initial={{ y: "96%", opacity: 0, filter: "blur(6px)" }}
      {...immediate ? { animate: { y: "0%", opacity: 1, filter: "blur(0px)" } } : {
        whileInView: { y: "0%", opacity: 1, filter: "blur(0px)" },
        viewport: VIEWPORT_ONCE
      }}
      transition={{
        duration,
        delay: delay + Math.min(idx * 0.055, 0.34),
        ease: MOTION_EASE.cinematic
      }}
    >
              {wordObj.word}
            </motion.span>
          </span>
          {idx < words.length - 1 ? " " : ""}
        </span>;
  })}
    </HeadingTag>;
}
export {
  TextReveal
};
