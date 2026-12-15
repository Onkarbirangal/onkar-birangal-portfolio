import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Eye,
  Github
} from "lucide-react";
import { ProjectPreviewVisual } from "../ProjectPreviewVisual";
import { TiltCard } from "./TiltCard";
import { useMotion } from "./MotionProvider";
import { computeShowcaseProgress, MOTION_EASE } from "./motionConfig";
gsap.registerPlugin(ScrollTrigger);
function HorizontalProjectShowcase({
  projects,
  onQuickView
}) {
  const { animationsEnabled, capabilities } = useMotion();
  const trackRef = useRef(null);
  const sectionAccentRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const items = projects.slice(0, 6);
  const showcaseState = computeShowcaseProgress(activeIndex, items.length);
  useEffect(() => {
    const accent = sectionAccentRef.current;
    if (!accent || !animationsEnabled || !capabilities.allowParallax) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        accent,
        { x: -24, opacity: 0.7 },
        {
          x: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: accent,
            start: "top 92%",
            end: "top 55%",
            scrub: 0.5
          }
        }
      );
    }, accent);
    return () => ctx.revert();
  }, [animationsEnabled, capabilities.allowParallax]);
  const scrollToSlide = (targetIdx) => {
    const track = trackRef.current;
    if (!track || items.length === 0) return;
    const clamped = Math.max(0, Math.min(items.length - 1, targetIdx));
    setActiveIndex(clamped);
    const cardEl = track.children[clamped];
    if (cardEl) {
      const targetLeft = cardEl.offsetLeft;
      track.scrollTo({
        left: targetLeft,
        behavior: animationsEnabled ? "smooth" : "auto"
      });
    }
  };
  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track || items.length <= 1) return;
    const firstChild = track.children[0];
    const step = (firstChild?.offsetWidth || 360) + 20;
    const idx = Math.round(track.scrollLeft / Math.max(1, step));
    setActiveIndex(Math.max(0, Math.min(items.length - 1, idx)));
  };
  if (items.length === 0) return null;
  return <div
    data-testid="horizontal-project-showcase"
    className="space-y-4 rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/75 dark:bg-[#0D1324]/78 p-5 sm:p-6 shadow-lg shadow-slate-900/5 dark:shadow-black/25"
  >
      <div
    ref={sectionAccentRef}
    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
  >
        <div className="space-y-1">
          <p className="font-mono text-xs text-[#7C3AED] dark:text-[#22D3EE]">
            Featured Horizontal Showcase
          </p>
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-950 dark:text-white tracking-tight">
            Flagship Builds — Slide &amp; Inspect
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {String(showcaseState.index + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </span>
          <div className="flex items-center gap-1.5">
            <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.92 } : void 0}
    disabled={!showcaseState.canPrev}
    onClick={() => scrollToSlide(showcaseState.index - 1)}
    aria-label="Previous showcase project"
    className="cursor-pointer inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#12192B] text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
  >
              <ArrowLeft className="w-4 h-4" />
            </motion.button>
            <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.92 } : void 0}
    disabled={!showcaseState.canNext}
    onClick={() => scrollToSlide(showcaseState.index + 1)}
    aria-label="Next showcase project"
    className="cursor-pointer inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#12192B] text-slate-700 dark:text-slate-200 hover:border-[#22D3EE] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
  >
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>

      {
    /* Horizontal Scroll Track */
  }
      <div
    ref={trackRef}
    onScroll={handleTrackScroll}
    tabIndex={0}
    aria-label="Horizontal featured projects showcase"
    onKeyDown={(e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollToSlide(showcaseState.index + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollToSlide(showcaseState.index - 1);
      }
    }}
    className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2 scroll-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
  >
        {items.map((project, idx) => <div
    key={project.id}
    className="snap-start shrink-0 w-[86%] sm:w-[68%] lg:w-[46%]"
  >
            <TiltCard
    enableTilt
    accentBorder={idx === showcaseState.index}
    cursorType="project"
    className="group h-full rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/95 dark:bg-[#12192B]/92 overflow-hidden hover:border-[#22D3EE]/70 transition-colors"
  >
              <div className="flex flex-col h-full">
                <div className="relative overflow-hidden">
                  <Link
    to={`/projects/${project.slug}`}
    aria-label={`Open ${project.name} case study`}
    className="block overflow-hidden"
  >
                    <div className="transition-transform duration-500 ease-out group-hover:scale-[1.06]">
                      <ProjectPreviewVisual project={project} className="aspect-[16/9]" />
                    </div>
                  </Link>
                  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#070A13]/85 via-[#070A13]/35 to-transparent flex items-end justify-between px-4 pb-2.5"
  >
                    <span className="font-mono text-[11px] text-white/90">
                      {project.category} · {project.status}
                    </span>
                    <span className="font-mono text-[11px] text-[#22D3EE] tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h4 className="font-display text-lg font-semibold text-slate-950 dark:text-white group-hover:text-[#7C3AED] dark:group-hover:text-[#22D3EE] transition-colors">
                      <Link to={`/projects/${project.slug}`}>{project.name}</Link>
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A1A9BB] line-clamp-2 leading-relaxed">
                      {project.shortDescription}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate pt-1">
                      {project.technologies.slice(0, 5).join(" \xB7 ")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/80 dark:border-white/10 text-xs">
                    <div className="flex items-center gap-3">
                      <Link
    to={`/projects/${project.slug}`}
    className="inline-flex items-center gap-1 font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline whitespace-nowrap"
  >
                        <span>Case Study</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
    type="button"
    onClick={() => onQuickView(project)}
    aria-label={`Quick inspect ${project.name}`}
    className="cursor-pointer inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 hover:text-[#22D3EE] transition-colors whitespace-nowrap"
  >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Quick View</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      {project.liveUrl && <a
    href={project.liveUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:text-[#22D3EE] transition-colors whitespace-nowrap"
  >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Live</span>
                        </a>}
                      {project.githubUrl && <a
    href={project.githubUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:text-[#8B5CF6] transition-colors whitespace-nowrap"
  >
                          <Github className="w-3.5 h-3.5" />
                          <span>Code</span>
                        </a>}
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard>
          </div>)}
      </div>

      {
    /* Live Progress Track & Direct Slide Indicators */
  }
      <div className="flex items-center justify-between gap-4 pt-1">
        <div className="flex-1 h-1.5 rounded-full bg-slate-200/90 dark:bg-white/10 overflow-hidden">
          <motion.div
    animate={{ scaleX: showcaseState.progress }}
    transition={{ duration: 0.35, ease: MOTION_EASE.cinematic }}
    className="h-full origin-left rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#22D3EE]"
  />
        </div>
        <div className="flex items-center gap-1.5">
          {items.map((proj, idx) => {
    const active = idx === showcaseState.index;
    return <button
      key={proj.id}
      type="button"
      onClick={() => scrollToSlide(idx)}
      aria-label={`Jump to showcase slide ${idx + 1}: ${proj.name}`}
      aria-current={active ? "true" : void 0}
      className={`cursor-pointer h-2 rounded-full transition-all duration-200 ${active ? "w-6 bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE]" : "w-2 bg-slate-300 dark:bg-white/20 hover:bg-[#8B5CF6]/70"}`}
    />;
  })}
        </div>
      </div>
    </div>;
}
export {
  HorizontalProjectShowcase
};
