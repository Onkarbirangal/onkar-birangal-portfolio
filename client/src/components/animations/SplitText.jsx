import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useMotion } from "./MotionProvider";
import { TextReveal } from "./TextReveal";
import {
  ANIMATION_DURATIONS,
  ANIMATION_EASINGS,
  ANIMATION_STAGGERS,
  ANIMATION_VIEWPORT
} from "../../config/animationConfig";

export function SplitTextReveal({
  text,
  as = "h2",
  mode = "words",
  className = "",
  delay = 0
}) {
  return <TextReveal text={text} as={as} mode={mode} className={className} delay={delay} />;
}

export function CharacterReveal({ text, as = "span", className = "", delay = 0 }) {
  return <TextReveal text={text} as={as} mode="letters" className={className} delay={delay} />;
}

export function WordReveal({ text, as = "h2", className = "", delay = 0 }) {
  return <TextReveal text={text} as={as} mode="words" className={className} delay={delay} />;
}

export function ScrambleText({ text, as = "p", className = "", delay = 0 }) {
  return <TextReveal text={text} as={as} mode="scramble" className={className} delay={delay} />;
}

export function GradientText({
  children,
  className = "",
  animated = true
}) {
  const { animationsEnabled } = useMotion();
  return (
    <span
      className={`bg-gradient-to-r from-[#8B5CF6] via-[#06B6D4] to-[#22D3EE] bg-clip-text text-transparent ${
        animated && animationsEnabled ? "bg-[length:200%_auto] animate-gradient-shift" : ""
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function BlurReveal({
  children,
  as = "div",
  className = "",
  delay = 0,
  y = 14
}) {
  const { animationsEnabled } = useMotion();
  const Tag = as;
  if (!animationsEnabled) {
    return <Tag className={className}>{children}</Tag>;
  }
  const MotionTag = motion[as] || motion.div;
  return (
    <MotionTag
      initial={{ opacity: 0, y, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={ANIMATION_VIEWPORT}
      transition={{
        duration: ANIMATION_DURATIONS.standard,
        delay,
        ease: ANIMATION_EASINGS.cinematic
      }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}

export function LineReveal({
  lines = [],
  className = "",
  lineClassName = "",
  delay = 0
}) {
  const { animationsEnabled } = useMotion();
  if (!animationsEnabled) {
    return (
      <div className={className}>
        {lines.map((line, idx) => (
          <div key={idx} className={lineClassName}>
            {line}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={className}>
      {lines.map((line, idx) => (
        <div key={idx} className="overflow-hidden">
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            whileInView={{ opacity: 1, y: "0%" }}
            viewport={ANIMATION_VIEWPORT}
            transition={{
              duration: ANIMATION_DURATIONS.standard,
              delay: delay + idx * ANIMATION_STAGGERS.line,
              ease: ANIMATION_EASINGS.cinematic
            }}
            className={lineClassName}
          >
            {line}
          </motion.div>
        </div>
      ))}
    </div>
  );
}

export function TypewriterText({
  items = [],
  className = "",
  typingMs = 56,
  deletingMs = 30,
  pauseMs = 1800
}) {
  const { animationsEnabled } = useMotion();
  const safeItems = items.length > 0 ? items : ["Full-Stack Developer"];
  const [itemIndex, setItemIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!animationsEnabled) {
      setCharIndex(safeItems[0].length);
      return;
    }
    const current = safeItems[itemIndex % safeItems.length];
    let delay = deleting ? deletingMs : typingMs;
    if (!deleting && charIndex === current.length) delay = pauseMs;
    else if (deleting && charIndex === 0) delay = 220;

    const timer = window.setTimeout(() => {
      if (!deleting && charIndex < current.length) {
        setCharIndex((c) => c + 1);
      } else if (!deleting && charIndex === current.length) {
        setDeleting(true);
      } else if (deleting && charIndex > 0) {
        setCharIndex((c) => c - 1);
      } else {
        setDeleting(false);
        setItemIndex((i) => (i + 1) % safeItems.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [animationsEnabled, charIndex, deleting, deletingMs, itemIndex, pauseMs, safeItems, typingMs]);

  const displayed = animationsEnabled
    ? safeItems[itemIndex % safeItems.length].slice(0, charIndex)
    : safeItems[0];

  return (
    <span className={className} aria-live="polite">
      {displayed}
      <span
        aria-hidden="true"
        className={`inline-block w-[2px] h-[1em] align-middle ml-1 bg-[#22D3EE] ${
          animationsEnabled ? "animate-caret-blink" : "opacity-0"
        }`}
      />
    </span>
  );
}

export function TextMarquee({
  items = [],
  className = "",
  speedSeconds = 26
}) {
  const { animationsEnabled } = useMotion();
  const list = items.length > 0 ? items : [];
  if (list.length === 0) return null;

  return (
    <div className={`relative overflow-hidden select-none ${className}`} aria-hidden="true">
      <div
        className={`flex items-center gap-8 whitespace-nowrap w-max ${
          animationsEnabled ? "animate-marquee-scroll hover:[animation-play-state:paused]" : ""
        }`}
        style={animationsEnabled ? { animationDuration: `${speedSeconds}s` } : undefined}
      >
        {[...list, ...list].map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-[#94A3B8]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE]" />
            <span>{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
