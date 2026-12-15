import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, ExternalLink, Github, Sparkles } from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { ProjectPreviewVisual } from "../components/ProjectPreviewVisual";
import { ProjectExplainerPanel } from "../components/ai/ProjectExplainerModal";
import {
  MOTION_EASE,
  MagneticButton,
  ParallaxImage,
  ParticleBackground,
  ScrollReveal,
  TextReveal,
  TiltCard,
  VIEWPORT_ONCE,
  useMotion
} from "../components/animations";
import { api } from "../services/api";
import { updateDocumentSeo } from "../utils/seo";
function ProjectDetailPage() {
  const { slug } = useParams();
  const { animationsEnabled } = useMotion();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError(null);
    api.getProjectBySlug(slug).then((item) => {
      if (active) setProject(item);
    }).catch((err) => {
      if (active) setError(err instanceof Error ? err.message : "Project not found.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug]);
  useEffect(() => {
    if (!project) return;
    updateDocumentSeo({
      title: `${project.name} \u2014 Onkar Ravindra Birangal`,
      description: project.shortDescription,
      canonicalPath: `/projects/${project.slug}`
    });
  }, [project]);
  return <div className="relative min-h-screen bg-[#F8FAFC] dark:bg-[#070A13] text-slate-900 dark:text-[#F8FAFC] flex flex-col">
      <ParticleBackground />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 lg:py-16 space-y-8">
        <Link
    to="/#projects"
    className="group inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-[#A1A9BB] hover:text-slate-950 dark:hover:text-white transition-colors"
  >
          <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-1" />
          <span>Back to All Projects</span>
        </Link>

        {loading ? <div className="space-y-6">
            <div className="h-10 w-1/2 rounded-lg bg-slate-200 dark:bg-[#141C2E] animate-pulse" />
            <div className="aspect-video rounded-2xl bg-slate-200 dark:bg-[#141C2E] animate-pulse" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 h-48 rounded-2xl bg-slate-200 dark:bg-[#141C2E] animate-pulse" />
              <div className="lg:col-span-4 h-48 rounded-2xl bg-slate-200 dark:bg-[#141C2E] animate-pulse" />
            </div>
          </div> : error || !project ? <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-10 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              Project Not Found
            </h1>
            <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
              {error || "This project could not be located."}
            </p>
            <Link
    to="/"
    className="inline-flex px-5 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#7C3AED] transition-colors"
  >
              Return Home
            </Link>
          </div> : <motion.article
    initial={animationsEnabled ? { opacity: 0, y: 12 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.36, ease: MOTION_EASE.cinematic }}
    className="space-y-10"
  >
            <div className="space-y-4">
              <motion.div
    initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.32 }}
    className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400"
  >
                <span className="text-[#7C3AED] dark:text-[#22D3EE] font-medium">
                  {project.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{project.status}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{project.views} recorded views</span>
              </motion.div>

              <TextReveal
    as="h1"
    mode="words"
    immediate
    text={project.name}
    className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white"
  />

              <motion.p
    initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: 0.12 }}
    className="text-base sm:text-lg text-slate-600 dark:text-[#A1A9BB] max-w-3xl leading-relaxed"
  >
                {project.shortDescription}
              </motion.p>

              <motion.div
    initial={animationsEnabled ? { opacity: 0, y: 10 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: 0.18 }}
    className="flex flex-wrap items-center gap-3 pt-2"
  >
                {project.liveUrl && <MagneticButton>
                    <motion.a
    whileTap={animationsEnabled ? { scale: 0.96 } : void 0}
    href={project.liveUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="group relative overflow-hidden inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] shadow-md shadow-[#8B5CF6]/25 transition-all"
  >
                      {animationsEnabled && <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-cta-sheen"
  />}
                      <ExternalLink className="relative z-10 w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      <span className="relative z-10">Open Live Application</span>
                    </motion.a>
                  </MagneticButton>}
                {project.githubUrl ? <MagneticButton strength={0.12}>
                    <motion.a
    whileTap={animationsEnabled ? { scale: 0.96 } : void 0}
    href={project.githubUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#141C2E] text-sm font-medium text-slate-900 dark:text-white hover:border-[#8B5CF6] hover:-translate-y-0.5 transition-all"
  >
                      <Github className="w-4 h-4" />
                      <span>View GitHub Source</span>
                    </motion.a>
                  </MagneticButton> : <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Source repository not publicly linked
                  </span>}
                <motion.a
    whileTap={animationsEnabled ? { scale: 0.96 } : void 0}
    href="#ai-explainer"
    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 text-[#6D28D9] dark:text-[#C4B5FD] text-sm font-medium hover:bg-[#8B5CF6] hover:text-white transition-colors"
  >
                  <Sparkles className="w-4 h-4" />
                  <span>Ask AI About This Project</span>
                </motion.a>
              </motion.div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 shadow-xl shadow-slate-900/5 dark:shadow-black/25">
              <ParallaxImage parallaxOffset={18}>
                <ProjectPreviewVisual project={project} className="aspect-video" />
              </ParallaxImage>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-8">
                <ScrollReveal className="space-y-3">
                  <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                    Overview &amp; Architecture
                  </h2>
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                    {project.detailedDescription}
                  </p>
                </ScrollReveal>

                {project.features.length > 0 && <div className="space-y-3">
                    <ScrollReveal>
                      <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                        Implemented Capabilities
                      </h2>
                    </ScrollReveal>
                    <ul className="space-y-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-200">
                      {project.features.map((feat, idx) => <motion.li
    key={feat}
    initial={animationsEnabled ? { opacity: 0, x: -12 } : false}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={VIEWPORT_ONCE}
    transition={{
      duration: 0.34,
      delay: Math.min(idx * 0.05, 0.25),
      ease: MOTION_EASE.cinematic
    }}
    className="flex items-start gap-2.5"
  >
                          <span className="text-[#8B5CF6] font-bold" aria-hidden="true">
                            –
                          </span>
                          <span>{feat}</span>
                        </motion.li>)}
                    </ul>
                  </div>}

                {(project.challenges || project.solutions) && <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                    {project.challenges && <ScrollReveal>
                        <TiltCard
    enableTilt={false}
    className="h-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5"
  >
                          <div className="space-y-2">
                            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                              Engineering Challenge
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                              {project.challenges}
                            </p>
                          </div>
                        </TiltCard>
                      </ScrollReveal>}
                    {project.solutions && <ScrollReveal delay={0.07}>
                        <TiltCard
    enableTilt={false}
    className="h-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5"
  >
                          <div className="space-y-2">
                            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                              Solution Approach
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                              {project.solutions}
                            </p>
                          </div>
                        </TiltCard>
                      </ScrollReveal>}
                  </div>}

                {
    /* Inline AI Project Explainer */
  }
                <ScrollReveal>
                  <section
    id="ai-explainer"
    className="rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141C2E] p-6 space-y-4 scroll-mt-24"
  >
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[#7C3AED] dark:text-[#22D3EE]">
                        Interactive Technical Walkthrough
                      </p>
                      <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                        ONKAR AI Project Explainer
                      </h2>
                    </div>
                    <ProjectExplainerPanel project={project} />
                  </section>
                </ScrollReveal>
              </div>

              <aside className="lg:col-span-4 space-y-6">
                <ScrollReveal delay={0.08} className="sticky top-24">
                  <TiltCard
    enableTilt={false}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-6"
  >
                    <div className="space-y-4">
                      <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                        Technology Stack
                      </h2>
                      <div className="flex flex-wrap gap-x-2.5 gap-y-1.5 text-sm font-mono text-slate-700 dark:text-slate-200 leading-relaxed">
                        {project.technologies.map((tech, idx) => <motion.span
    key={tech}
    initial={animationsEnabled ? { opacity: 0, y: 6 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.25, delay: 0.1 + idx * 0.03 }}
    className="inline-flex items-center gap-2.5"
  >
                            <span>{tech}</span>
                            {idx < project.technologies.length - 1 && <span aria-hidden="true" className="text-slate-400">
                                ·
                              </span>}
                          </motion.span>)}
                      </div>
                      <dl className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2.5 text-sm">
                        <div className="flex justify-between gap-2">
                          <dt className="text-slate-500 dark:text-slate-400">Category</dt>
                          <dd className="font-medium text-slate-900 dark:text-white">
                            {project.category}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                          <dd className="font-medium text-slate-900 dark:text-white">
                            {project.status}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </TiltCard>
                </ScrollReveal>
              </aside>
            </div>
          </motion.article>}
      </main>
      <Footer />
      </div>
    </div>;
}
export {
  ProjectDetailPage
};
