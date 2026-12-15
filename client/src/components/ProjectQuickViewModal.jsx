import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CheckCircle2, ExternalLink, Github, Maximize2, Sparkles, X } from "lucide-react";
import { ProjectPreviewVisual } from "./ProjectPreviewVisual";
import { MOTION_EASE, modalTransition, useMotion } from "./animations";
function ProjectQuickViewModal({
  project,
  onClose,
  onExplainWithAi
}) {
  const { animationsEnabled } = useMotion();
  const [fullscreenVisual, setFullscreenVisual] = useState(false);
  useEffect(() => {
    setFullscreenVisual(false);
  }, [project]);
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (fullscreenVisual) {
          setFullscreenVisual(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.__obLenis?.stop();
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      window.__obLenis?.start();
    };
  }, [project, onClose, fullscreenVisual]);
  return <AnimatePresence>
      {project && <motion.div
    key="project-quickview-backdrop"
    initial={animationsEnabled ? { opacity: 0 } : false}
    animate={{ opacity: 1 }}
    exit={animationsEnabled ? { opacity: 0 } : void 0}
    transition={{ duration: 0.2 }}
    onClick={onClose}
    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
  >
          <motion.div
    key={project.id}
    role="dialog"
    aria-modal="true"
    aria-labelledby="quickview-project-title"
    variants={animationsEnabled ? modalTransition : void 0}
    initial={animationsEnabled ? "initial" : false}
    animate={animationsEnabled ? "animate" : void 0}
    exit={animationsEnabled ? "exit" : void 0}
    onClick={(e) => e.stopPropagation()}
    className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0E1424] shadow-2xl shadow-black/50"
  >
            {
    /* Header bar */
  }
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-white/95 dark:bg-[#0E1424]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10">
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#7C3AED] dark:text-[#22D3EE] truncate">
                  {project.category} · {project.status} · {project.views} views
                </p>
                <h2
    id="quickview-project-title"
    className="font-display text-lg sm:text-xl font-bold text-slate-950 dark:text-white truncate"
  >
                  {project.name}
                </h2>
              </div>
              <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.9 } : void 0}
    onClick={onClose}
    aria-label="Close project details modal"
    className="cursor-pointer inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:border-[#8B5CF6] transition-colors shrink-0"
  >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              <motion.div
    initial={animationsEnabled ? { opacity: 0, scale: 0.98 } : false}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.32, ease: MOTION_EASE.cinematic }}
    className="group relative overflow-hidden rounded-xl border border-slate-200 dark:border-white/10"
  >
                <ProjectPreviewVisual project={project} className="aspect-video" />
                <button
    type="button"
    onClick={() => setFullscreenVisual(true)}
    aria-label={`Open fullscreen preview of ${project.name}`}
    className="cursor-pointer absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#070A13]/80 text-white text-xs font-medium border border-white/15 hover:border-[#06B6D4] backdrop-blur-md transition-colors"
  >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Fullscreen</span>
                </button>
              </motion.div>

              <div className="space-y-2">
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Architecture &amp; Summary
                </h3>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                  {project.detailedDescription || project.shortDescription}
                </p>
              </div>

              {project.features.length > 0 && <div className="space-y-2.5">
                  <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Key Capabilities
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    {project.features.slice(0, 6).map((feat) => <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2
    className="w-4 h-4 text-[#22D3EE] mt-0.5 shrink-0"
    aria-hidden="true"
  />
                        <span>{feat}</span>
                      </li>)}
                  </ul>
                </div>}

              {(project.challenges || project.solutions) && <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.challenges && <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#141C2E]/80 p-4 space-y-1">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        Engineering Challenge
                      </p>
                      <p className="text-xs text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                        {project.challenges}
                      </p>
                    </div>}
                  {project.solutions && <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#141C2E]/80 p-4 space-y-1">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        Solution Approach
                      </p>
                      <p className="text-xs text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                        {project.solutions}
                      </p>
                    </div>}
                </div>}

              <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 space-y-4">
                <p className="text-xs font-mono text-slate-600 dark:text-slate-300">
                  Stack: {project.technologies.join(" \xB7 ")}
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
    to={`/projects/${project.slug}`}
    onClick={onClose}
    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-xs sm:text-sm font-semibold hover:bg-[#7C3AED] transition-colors"
  >
                    <span>Open Full Case Study</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>

                  {project.liveUrl && <a
    href={project.liveUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141C2E] text-xs sm:text-sm font-medium text-slate-800 dark:text-white hover:border-[#22D3EE] transition-colors"
  >
                      <ExternalLink className="w-4 h-4" />
                      <span>Live Demo</span>
                    </a>}

                  {project.githubUrl && <a
    href={project.githubUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141C2E] text-xs sm:text-sm font-medium text-slate-800 dark:text-white hover:border-[#8B5CF6] transition-colors"
  >
                      <Github className="w-4 h-4" />
                      <span>Source Code</span>
                    </a>}

                  <button
    type="button"
    onClick={() => {
      const target = project;
      onClose();
      onExplainWithAi(target);
    }}
    className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 text-[#6D28D9] dark:text-[#C4B5FD] text-xs sm:text-sm font-medium hover:bg-[#8B5CF6] hover:text-white transition-colors"
  >
                    <Sparkles className="w-4 h-4" />
                    <span>Explain with AI</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Unobstructed Fullscreen Project Visual Lightbox */}
          {fullscreenVisual && <div
    role="dialog"
    aria-modal="true"
    aria-label={`Fullscreen preview: ${project.name}`}
    onClick={(e) => {
      e.stopPropagation();
      setFullscreenVisual(false);
    }}
    className="fixed inset-0 z-[90] flex flex-col items-center justify-center p-4 sm:p-8 bg-[#070A13]/95 backdrop-blur-xl"
  >
              <div
    onClick={(e) => e.stopPropagation()}
    className="w-full max-w-5xl space-y-3"
  >
                <div className="flex items-center justify-between gap-4 text-white">
                  <p className="font-display text-sm sm:text-base font-semibold truncate">
                    {project.name} · {project.category}
                  </p>
                  <button
    type="button"
    onClick={() => setFullscreenVisual(false)}
    aria-label="Close fullscreen preview"
    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
  >
                    <X className="w-4 h-4" />
                    <span>Close (Esc)</span>
                  </button>
                </div>
                <div className="overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
                  <ProjectPreviewVisual project={project} className="aspect-video" />
                </div>
              </div>
            </div>}
        </motion.div>}
    </AnimatePresence>;
}
export {
  ProjectQuickViewModal
};
