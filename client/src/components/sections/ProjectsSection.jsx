import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpDown,
  ArrowUpRight,
  ExternalLink,
  Eye,
  Github,
  LayoutGrid,
  List,
  Search,
  Sparkles,
  X
} from "lucide-react";
import { ProjectPreviewVisual } from "../ProjectPreviewVisual";
import { ProjectQuickViewModal } from "../ProjectQuickViewModal";
import {
  AnimatedCounter,
  HorizontalProjectShowcase,
  MOTION_EASE,
  MOTION_SPRING,
  ParallaxImage,
  ScrollReveal,
  SectionBackdropAccent,
  TextReveal,
  TiltCard,
  sortProjects,
  useMotion
} from "../animations";
import { ProjectExplainerModal } from "../ai/ProjectExplainerModal";
const PROJECT_FILTERS = [
  "All",
  "Featured",
  "Python",
  "Django",
  "MERN Stack",
  "AI Projects",
  "React.js",
  "Full Stack",
  "Other"
];
function ProjectsSection({ projects }) {
  const { animationsEnabled } = useMotion();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedTech, setSelectedTech] = useState(null);
  const [sortBy, setSortBy] = useState("featured");
  const [layout, setLayout] = useState("grid");
  const [explainingProject, setExplainingProject] = useState(null);
  const [quickViewProject, setQuickViewProject] = useState(null);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const techFilter = selectedTech ? selectedTech.toLowerCase() : null;
    const matched = projects.filter((p) => {
      const catOk = category === "All" ? true : category === "Featured" ? p.featured : category === "Python" ? p.category === "Python" || p.technologies.some((t) => t.toLowerCase().includes("python")) : p.category === category;
      const techOk = !techFilter || p.technologies.some((t) => t.toLowerCase() === techFilter);
      const qOk = !q || p.name.toLowerCase().includes(q) || p.shortDescription.toLowerCase().includes(q) || p.technologies.some((t) => t.toLowerCase().includes(q));
      return catOk && techOk && qOk;
    });
    return sortProjects(matched, sortBy);
  }, [projects, category, search, selectedTech, sortBy]);
  const handleTechTagClick = (tech) => {
    setSelectedTech((prev) => prev && prev.toLowerCase() === tech.toLowerCase() ? null : tech);
  };
  return <section
    id="projects"
    className="relative overflow-hidden py-16 lg:py-24 border-b border-slate-200/80 dark:border-white/10 scroll-mt-16"
  >
      <SectionBackdropAccent variant="dual" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <TextReveal
    as="p"
    mode="scramble"
    text="05. Project Portfolio"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
            <TextReveal
    as="h2"
    mode="words"
    text="Selected Python, Django & Full-Stack Applications"
    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white"
  />
            <ScrollReveal delay={0.08}>
              <p className="text-sm sm:text-base text-slate-600 dark:text-[#A1A9BB]">
                Real software projects across Python, Django, FastAPI, MERN, React, and WebRTC—each
                managed dynamically and explorable with ONKAR AI.
              </p>
            </ScrollReveal>
          </div>

          <ScrollReveal delay={0.1} className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:flex-initial sm:w-64">
              <Search
    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
    aria-hidden="true"
  />
              <label htmlFor="project-search" className="sr-only">
                Search projects
              </label>
              <input
    id="project-search"
    type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search projects or tech..."
    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-white/12 bg-white/90 dark:bg-[#12192B]/88 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all"
  />
            </div>

            <div className="relative">
              <ArrowUpDown
    className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
    aria-hidden="true"
  />
              <label htmlFor="project-sort" className="sr-only">
                Sort projects
              </label>
              <select
    id="project-sort"
    value={sortBy}
    onChange={(e) => setSortBy(e.target.value)}
    className="cursor-pointer pl-8 pr-3 py-2.5 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-white/12 bg-white/90 dark:bg-[#12192B]/88 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all"
  >
                <option value="featured">Sort: Featured</option>
                <option value="live">Sort: Live Deployed</option>
                <option value="views">Sort: Most Viewed</option>
                <option value="alpha">Sort: A–Z</option>
              </select>
            </div>

            <div className="inline-flex items-center p-1 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100/95 dark:bg-[#101625]/95">
              {[
    { id: "grid", label: "Grid view", icon: LayoutGrid },
    { id: "list", label: "List view", icon: List }
  ].map((item) => {
    const Icon = item.icon;
    const active = layout === item.id;
    return <button
      key={item.id}
      type="button"
      onClick={() => setLayout(item.id)}
      aria-label={item.label}
      aria-pressed={active}
      className={`relative cursor-pointer p-2 rounded-md transition-colors ${active ? "text-slate-950 dark:text-white" : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"}`}
    >
                    {active && <motion.span
      layoutId="projects-layout-toggle"
      transition={MOTION_SPRING.snappy}
      className="absolute inset-0 rounded-md bg-white dark:bg-[#8B5CF6] shadow-sm"
    />}
                    <Icon className="relative z-10 w-4 h-4" />
                  </button>;
  })}
            </div>
          </ScrollReveal>
        </div>

        {
    /* Cinematic Horizontal Project Showcase */
  }
        {!search.trim() && !selectedTech && <HorizontalProjectShowcase
    projects={projects.filter((p) => p.featured || Boolean(p.liveUrl))}
    onQuickView={(proj) => setQuickViewProject(proj)}
  />}

        {
    /* Interactive Category Tabs with spring-gliding indicator */
  }
        <div
    role="tablist"
    aria-label="Filter projects by category"
    className="flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-slate-100/85 dark:bg-[#101625]/90 border border-slate-200 dark:border-white/10"
  >
          {PROJECT_FILTERS.map((cat) => {
    const active = category === cat;
    return <button
      key={cat}
      type="button"
      role="tab"
      aria-selected={active}
      onClick={() => setCategory(cat)}
      className={`relative cursor-pointer px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${active ? "text-slate-950 dark:text-white" : "text-slate-700 dark:text-[#A1A9BB] hover:text-slate-950 dark:hover:text-white"}`}
    >
                {active && <motion.span
      layoutId="projects-active-tab"
      transition={MOTION_SPRING.snappy}
      className="absolute inset-0 rounded-lg bg-white dark:bg-[#8B5CF6] shadow-sm"
    />}
                <span className="relative z-10">{cat}</span>
              </button>;
  })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            Showing <AnimatedCounter value={filtered.length} /> of {projects.length} projects
            {selectedTech ? ` tagged "${selectedTech}"` : ""}
          </p>

          <AnimatePresence>
            {selectedTech && <motion.button
    type="button"
    initial={animationsEnabled ? { opacity: 0, scale: 0.9 } : false}
    animate={{ opacity: 1, scale: 1 }}
    exit={animationsEnabled ? { opacity: 0, scale: 0.9 } : void 0}
    transition={{ duration: 0.16 }}
    onClick={() => setSelectedTech(null)}
    data-testid="clear-tech-filter"
    className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#8B5CF6]/45 bg-[#8B5CF6]/12 text-xs font-mono text-[#7C3AED] dark:text-[#22D3EE] hover:bg-[#8B5CF6]/20 transition-colors"
  >
                <span>Tech: {selectedTech}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </motion.button>}
          </AnimatePresence>
        </div>

        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? <motion.div
    key="projects-empty"
    initial={animationsEnabled ? { opacity: 0, y: 10 } : false}
    animate={{ opacity: 1, y: 0 }}
    exit={animationsEnabled ? { opacity: 0, y: -8 } : void 0}
    transition={{ duration: 0.2 }}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#12192B]/85 p-12 text-center space-y-3"
  >
              <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
                No projects matched your current filter.
              </p>
              <button
    type="button"
    onClick={() => {
      setCategory("All");
      setSearch("");
      setSelectedTech(null);
    }}
    className="cursor-pointer px-4 py-2 text-xs font-medium rounded-lg bg-[#8B5CF6] text-white hover:bg-[#7C3AED] transition-colors"
  >
                Show All Projects
              </button>
            </motion.div> : <motion.div
    key="projects-collection"
    layout={animationsEnabled}
    transition={MOTION_SPRING.gentle}
    className={layout === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-5"}
  >
              <AnimatePresence mode="popLayout">
                {filtered.map((project, idx) => <motion.div
    key={project.id}
    layout={animationsEnabled ? "position" : false}
    initial={animationsEnabled ? { opacity: 0, y: 16, scale: 0.97 } : false}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={animationsEnabled ? { opacity: 0, scale: 0.95 } : void 0}
    transition={{
      layout: MOTION_SPRING.gentle,
      duration: 0.34,
      delay: Math.min(idx * 0.035, 0.18),
      ease: MOTION_EASE.cinematic
    }}
  >
                    <TiltCard
    enableTilt={layout === "grid"}
    accentBorder={project.featured}
    cursorType="project"
    className="group h-full rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/88 dark:bg-[#12192B]/84 overflow-hidden hover:border-[#8B5CF6]/70 hover:shadow-xl hover:shadow-[#8B5CF6]/15 transition-all duration-200"
  >
                      <article
    className={layout === "list" ? "grid grid-cols-1 md:grid-cols-12 h-full" : "flex flex-col h-full"}
  >
                        <Link
    to={`/projects/${project.slug}`}
    className={`${layout === "list" ? "md:col-span-4 block" : "block"} overflow-hidden relative`}
    aria-label={`View details for ${project.name}`}
  >
                          <ParallaxImage parallaxOffset={12} delay={Math.min(idx * 0.03, 0.15)}>
                            <div className="transition-transform duration-500 ease-out group-hover:scale-[1.06]">
                              <ProjectPreviewVisual
    project={project}
    className={layout === "list" ? "h-full min-h-[190px]" : "aspect-video"}
  />
                            </div>
                          </ParallaxImage>
                          <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#070A13]/85 via-[#070A13]/40 to-transparent opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-out flex items-end justify-between px-4 pb-2.5"
  >
                            <span className="text-xs font-medium tracking-wide text-white/95 inline-flex items-center gap-1">
                              <span>Explore Case Study</span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#22D3EE] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </span>
                          </div>
                        </Link>

                        <div
    className={`p-5 sm:p-6 flex flex-col justify-between gap-4 ${layout === "list" ? "md:col-span-8" : "flex-1"}`}
  >
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span>{project.category}</span>
                              <span aria-hidden="true">·</span>
                              <span
    className={project.status === "Live" ? "text-emerald-700 dark:text-emerald-400 font-medium" : project.status === "In Development" ? "text-amber-700 dark:text-amber-400 font-medium" : "text-slate-600 dark:text-slate-300"}
  >
                                {project.status}
                              </span>
                              {project.featured && <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#7C3AED] dark:text-[#22D3EE] font-medium">
                                    Featured
                                  </span>
                                </>}
                            </div>

                            <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950 dark:text-white tracking-tight">
                              <Link
    to={`/projects/${project.slug}`}
    className="hover:text-[#8B5CF6] dark:hover:text-[#22D3EE] transition-colors"
  >
                                {project.name}
                              </Link>
                            </h3>

                            <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed line-clamp-3">
                              {project.shortDescription}
                            </p>

                            {
    /* Interactive clickable technology tags for instant stack filtering */
  }
                            <div
    aria-label={`Technologies used in ${project.name}`}
    className="flex flex-wrap items-center gap-x-2 gap-y-1.5 pt-1"
  >
                              {project.technologies.map((tech, techIdx) => {
    const isActiveTech = selectedTech?.toLowerCase() === tech.toLowerCase();
    return <span key={tech} className="inline-flex items-center gap-2">
                                    <motion.button
      type="button"
      whileHover={animationsEnabled ? { y: -1 } : void 0}
      whileTap={animationsEnabled ? { scale: 0.94 } : void 0}
      onClick={() => handleTechTagClick(tech)}
      aria-pressed={isActiveTech}
      title={`Filter projects by ${tech}`}
      className={`cursor-pointer text-xs font-mono transition-colors ${isActiveTech ? "text-[#7C3AED] dark:text-[#22D3EE] underline decoration-[#22D3EE] underline-offset-4 font-semibold" : "text-slate-500 dark:text-slate-400 hover:text-[#7C3AED] dark:hover:text-[#22D3EE]"}`}
    >
                                      {tech}
                                    </motion.button>
                                    {techIdx < project.technologies.length - 1 && <span
      aria-hidden="true"
      className="text-slate-300 dark:text-white/20 text-xs"
    >
                                        ·
                                      </span>}
                                  </span>;
  })}
                            </div>
                          </div>

                          <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                              <div className="flex items-center gap-3">
                                <Link
    to={`/projects/${project.slug}`}
    className="group/link inline-flex items-center gap-1 font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline whitespace-nowrap shrink-0"
  >
                                  <span>View Details</span>
                                  <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                                </Link>
                                <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.95 } : void 0}
    onClick={() => setQuickViewProject(project)}
    aria-label={`Quick view ${project.name}`}
    className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors whitespace-nowrap shrink-0"
  >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Quick View</span>
                                </motion.button>
                              </div>

                              <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.95 } : void 0}
    onClick={() => setExplainingProject(project)}
    aria-label={`Explain ${project.name} with AI`}
    className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[#6D28D9] dark:text-[#C4B5FD] hover:bg-[#8B5CF6] hover:text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
  >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Explain with AI</span>
                              </motion.button>
                            </div>

                            <div className="flex items-center gap-4 text-xs font-medium">
                              {project.liveUrl && <a
    href={project.liveUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="link-underline-slide inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:text-[#06B6D4] transition-colors whitespace-nowrap shrink-0"
  >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Live Demo</span>
                                </a>}
                              {project.githubUrl ? <a
    href={project.githubUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="link-underline-slide inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:text-[#8B5CF6] transition-colors whitespace-nowrap shrink-0"
  >
                                  <Github className="w-3.5 h-3.5" />
                                  <span>GitHub</span>
                                </a> : <span className="text-slate-400 dark:text-slate-500">
                                  Source private / WIP
                                </span>}
                            </div>
                          </div>
                        </div>
                      </article>
                    </TiltCard>
                  </motion.div>)}
              </AnimatePresence>
            </motion.div>}
        </AnimatePresence>
      </div>

      <ProjectQuickViewModal
    project={quickViewProject}
    onClose={() => setQuickViewProject(null)}
    onExplainWithAi={(proj) => setExplainingProject(proj)}
  />

      <ProjectExplainerModal
    project={explainingProject}
    onClose={() => setExplainingProject(null)}
  />
    </section>;
}
export {
  ProjectsSection
};
