import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useMotion } from "./MotionProvider";
import { smoothScrollTo } from "./SmoothScrollProvider";
import { computeActiveChapterIndex, MOTION_SPRING } from "./motionConfig";
const CHAPTERS = [
  { id: "hero-top", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "services", label: "Services" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "github", label: "GitHub" },
  { id: "blog", label: "Blog" },
  { id: "resume", label: "Resume" },
  { id: "contact", label: "Contact" }
];
function SectionChapterRail() {
  useMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  useEffect(() => {
    const updateActive = () => {
      const tops = CHAPTERS.map((chapter, idx) => {
        if (idx === 0) return -window.scrollY;
        const el = document.getElementById(chapter.id);
        return el ? el.getBoundingClientRect().top : Number.POSITIVE_INFINITY;
      });
      setActiveIndex(computeActiveChapterIndex(tops, 240));
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);
  const handleJump = (id, idx) => {
    if (idx === 0) {
      smoothScrollTo(0);
      return;
    }
    if (document.getElementById(id)) {
      smoothScrollTo(`#${id}`, -72);
    }
  };
  return <nav
    aria-label="Page section chapters"
    className="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-1.5 py-3 px-2 rounded-2xl border border-slate-200/75 dark:border-white/12 bg-white/80 dark:bg-[#0D1425]/80 backdrop-blur-xl shadow-lg shadow-slate-900/5 dark:shadow-black/40"
  >
      {/* Subtle vertical scroll progress track */}
      <span
    aria-hidden="true"
    className="pointer-events-none absolute right-[13px] top-4 bottom-4 w-[2px] rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden"
  >
        <span
    className="block w-full h-full origin-top rounded-full bg-gradient-to-b from-[#8B5CF6] via-[#3B82F6] to-[#06B6D4]"
    style={{ transform: `scaleY(${scrollProgress})` }}
  />
      </span>

      {CHAPTERS.map((chapter, idx) => {
    const isActive = activeIndex === idx;
    const isHovered = hoveredIndex === idx;
    return <button
      key={chapter.id}
      type="button"
      onClick={() => handleJump(chapter.id, idx)}
      onMouseEnter={() => setHoveredIndex(idx)}
      onMouseLeave={() => setHoveredIndex(null)}
      aria-label={`Jump to ${chapter.label}`}
      aria-current={isActive ? "location" : void 0}
      className="group relative z-10 cursor-pointer flex items-center justify-end gap-2 px-1 py-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
    >
            <span
      className={`font-mono text-[10px] tracking-wide transition-all duration-200 whitespace-nowrap ${isHovered ? "opacity-100 translate-x-0 text-slate-900 dark:text-[#F8FAFC]" : "opacity-0 translate-x-1 pointer-events-none w-0 overflow-hidden"}`}
    >
              {chapter.label}
            </span>
            <span className="relative flex items-center justify-center w-3 h-3">
              {isActive && <motion.span
      layoutId="chapter-rail-active"
      transition={MOTION_SPRING.snappy}
      className="absolute inset-0 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] shadow-[0_0_12px_rgba(6,182,212,0.75)]"
    />}
              <span
      className={`relative z-10 rounded-full transition-all duration-200 ${isActive ? "w-1.5 h-1.5 bg-white" : "w-1.5 h-1.5 bg-slate-400/75 dark:bg-slate-500/80 group-hover:scale-125 group-hover:bg-[#8B5CF6] dark:group-hover:bg-[#06B6D4]"}`}
    />
            </span>
          </button>;
  })}
    </nav>;
}
export {
  SectionChapterRail
};
