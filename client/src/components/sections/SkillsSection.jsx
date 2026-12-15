import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  Braces,
  Code2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  Layout,
  Lock,
  Search,
  Server,
  Terminal,
  Wrench,
  Zap
} from "lucide-react";
import {
  AnimatedCounter,
  InteractiveTechOrbit,
  MOTION_EASE,
  MOTION_SPRING,
  ScrollReveal,
  SectionBackdropAccent,
  TextReveal,
  TiltCard,
  VIEWPORT_ONCE,
  computeSkillCategoryBreakdown,
  useMotion
} from "../animations";
import { useTheme } from "../../context/ThemeContext";
const CATEGORIES = [
  "All",
  "Programming",
  "Frontend",
  "Backend",
  "Databases",
  "Tools",
  "Core Concepts"
];
const CATEGORY_ICONS = {
  Programming: Code2,
  Frontend: Layout,
  Backend: Server,
  Databases: Database,
  Tools: Wrench,
  "Core Concepts": Cpu
};
function getTechIcon(skill) {
  const name = skill.name.toLowerCase();
  if (name.includes("python") || name.includes("terminal")) return Terminal;
  if (name.includes("javascript") || name.includes("typescript") || name.includes("java"))
    return Braces;
  if (name.includes("html") || name.includes("css") || name.includes("bootstrap")) return FileCode2;
  if (name.includes("react") || name.includes("vite")) return Zap;
  if (name.includes("git")) return GitBranch;
  if (name.includes("auth") || name.includes("security")) return Lock;
  if (name.includes("rest") || name.includes("api") || name.includes("postman")) return Globe;
  if (name.includes("full-stack") || name.includes("oop") || name.includes("crud")) return Layers;
  return CATEGORY_ICONS[skill.category] || Code2;
}
function SkillsSection({ skills }) {
  const { animationsEnabled } = useMotion();
  const { theme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter((s) => {
      const catMatch = selectedCategory === "All" || s.category === selectedCategory;
      const textMatch = !q || s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [skills, selectedCategory, query]);
  const categoryBreakdown = useMemo(
    () => computeSkillCategoryBreakdown(skills, CATEGORIES.slice(1)),
    [skills]
  );
  const chartData = useMemo(
    () => categoryBreakdown.map((item) => ({
      category: item.category,
      shortLabel: item.category === "Core Concepts" ? "Concepts" : item.category,
      count: item.count
    })),
    [categoryBreakdown]
  );
  const isDark = theme === "dark";
  return <section
    id="skills"
    className="relative overflow-hidden py-16 lg:py-24 border-b border-slate-200/80 dark:border-white/10 bg-slate-50/60 dark:bg-[#0A0F1D]/65 scroll-mt-16"
  >
      <SectionBackdropAccent variant="cyan" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <TextReveal
    as="p"
    mode="scramble"
    text="03. Technical Skills"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
            <TextReveal
    as="h2"
    mode="words"
    text="Languages, Frameworks & Engineering Tooling"
    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white"
  />
          </div>

          <ScrollReveal delay={0.08} className="relative w-full md:w-72">
            <Search
    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
    aria-hidden="true"
  />
            <label htmlFor="skill-search" className="sr-only">
              Filter technical skills
            </label>
            <input
    id="skill-search"
    type="search"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search skills or tools..."
    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-white/12 bg-white/90 dark:bg-[#12192B]/88 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 transition-all"
  />
          </ScrollReveal>
        </div>

        {
    /* Interactive Technology Orbit */
  }
        <InteractiveTechOrbit
    selectedCategory={selectedCategory}
    onSelectCategory={(cat) => setSelectedCategory(cat)}
  />

        {
    /* Real-Data Interactive Domain Distribution Chart (Recharts — actual skill counts only, zero fabricated %) */
  }
        <ScrollReveal>
          <div
    data-testid="skills-domain-chart"
    className="rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/88 dark:bg-[#111829]/85 p-5 sm:p-6 space-y-4"
  >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                  Documented Stack Distribution by Domain
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Real count of documented technologies across each engineering domain — click any
                  bar or domain card to filter.
                </p>
              </div>
              <span className="font-mono text-xs text-[#7C3AED] dark:text-[#22D3EE] tabular-nums">
                <AnimatedCounter value={skills.length} /> verified skills
              </span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
    data={chartData}
    margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
  >
                  <CartesianGrid
    strokeDasharray="3 3"
    vertical={false}
    stroke={isDark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.08)"}
  />
                  <XAxis
    dataKey="shortLabel"
    tick={{ fontSize: 11, fill: isDark ? "#94A3B8" : "#475569" }}
    axisLine={false}
    tickLine={false}
  />
                  <YAxis
    allowDecimals={false}
    tick={{ fontSize: 11, fill: isDark ? "#94A3B8" : "#475569" }}
    axisLine={false}
    tickLine={false}
  />
                  <Tooltip
    cursor={{
      fill: isDark ? "rgba(139, 92, 246, 0.12)" : "rgba(139, 92, 246, 0.08)"
    }}
    contentStyle={{
      backgroundColor: isDark ? "#0D1322" : "#FFFFFF",
      border: isDark ? "1px solid rgba(255,255,255,0.14)" : "1px solid rgba(15,23,42,0.12)",
      borderRadius: "10px",
      color: isDark ? "#F8FAFC" : "#0F172A",
      fontSize: "12px"
    }}
    formatter={(val) => [`${val} skills`, "Documented"]}
  />
                  <Bar
    dataKey="count"
    radius={[6, 6, 0, 0]}
    maxBarSize={42}
    isAnimationActive={animationsEnabled}
    onClick={(entry) => {
      const payload = entry?.payload;
      const cat = payload?.category;
      if (!cat) return;
      setSelectedCategory((prev) => prev === cat ? "All" : cat);
    }}
    className="cursor-pointer"
  >
                    {chartData.map((entry, idx) => {
    const active = selectedCategory === entry.category;
    const fill = active ? "#22D3EE" : idx % 2 === 0 ? "#8B5CF6" : "#6366F1";
    return <Cell key={entry.category} fill={fill} />;
  })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </ScrollReveal>

        {
    /* Animated Skills Domain Overview Strip (real counts per domain; click to filter) */
  }
        <div
    aria-label="Skills distribution by engineering domain"
    className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
  >
          {categoryBreakdown.map((item, idx) => {
    const Icon = CATEGORY_ICONS[item.category] || Code2;
    const isSelected = selectedCategory === item.category;
    return <motion.button
      key={item.category}
      type="button"
      whileHover={animationsEnabled ? { y: -2 } : void 0}
      whileTap={animationsEnabled ? { scale: 0.97 } : void 0}
      onClick={() => setSelectedCategory(
        (prev) => prev === item.category ? "All" : item.category
      )}
      aria-pressed={isSelected}
      className={`cursor-pointer text-left rounded-xl border p-3.5 transition-all ${isSelected ? "border-[#8B5CF6] bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/18 shadow-sm" : "border-slate-200/90 dark:border-white/10 bg-white/80 dark:bg-[#12192B]/75 hover:border-[#8B5CF6]/55"}`}
    >
                <div className="flex items-center justify-between gap-2">
                  <Icon
      className={`w-3.5 h-3.5 ${isSelected ? "text-[#7C3AED] dark:text-[#22D3EE]" : "text-slate-400"}`}
      aria-hidden="true"
    />
                  <span className="font-mono text-sm font-semibold text-slate-950 dark:text-white tabular-nums">
                    <AnimatedCounter value={item.count} />
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200 mt-2 truncate">
                  {item.category}
                </p>
                <div className="mt-2 h-1 w-full rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
                  <motion.div
      initial={animationsEnabled ? { scaleX: 0 } : false}
      whileInView={{ scaleX: item.ratio }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: 0.55,
        delay: idx * 0.05,
        ease: MOTION_EASE.cinematic
      }}
      className={`h-full origin-left rounded-full ${isSelected ? "bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE]" : "bg-gradient-to-r from-[#8B5CF6]/75 to-[#06B6D4]/75"}`}
    />
                </div>
              </motion.button>;
  })}
        </div>

        {
    /* Interactive Category Segmented Filter with spring-gliding indicator */
  }
        <div
    role="tablist"
    aria-label="Filter skills by category"
    className="flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-slate-200/75 dark:bg-[#101625]/90 border border-slate-200 dark:border-white/10 w-fit"
  >
          {CATEGORIES.map((cat) => {
    const active = selectedCategory === cat;
    return <button
      key={cat}
      type="button"
      role="tab"
      aria-selected={active}
      onClick={() => setSelectedCategory(cat)}
      className={`relative cursor-pointer px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${active ? "text-slate-950 dark:text-white" : "text-slate-700 dark:text-[#A1A9BB] hover:text-slate-950 dark:hover:text-white"}`}
    >
                {active && <motion.span
      layoutId="skills-active-tab"
      transition={MOTION_SPRING.snappy}
      className="absolute inset-0 rounded-lg bg-white dark:bg-[#8B5CF6] shadow-sm"
    />}
                <span className="relative z-10">{cat}</span>
              </button>;
  })}
        </div>

        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          Showing <AnimatedCounter value={filtered.length} /> of {skills.length} skills
          {selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}
        </p>

        {filtered.length === 0 ? <motion.div
    key="skills-empty"
    initial={animationsEnabled ? { opacity: 0, y: 10 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.2 }}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#12192B]/85 p-10 text-center space-y-3"
  >
            <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
              No skills match &ldquo;{query}&rdquo; in {selectedCategory}.
            </p>
            <button
    type="button"
    onClick={() => {
      setSelectedCategory("All");
      setQuery("");
    }}
    className="cursor-pointer px-4 py-2 text-xs font-medium rounded-lg bg-[#8B5CF6] text-white hover:bg-[#7C3AED] transition-colors"
  >
              Reset Filter
            </button>
          </motion.div> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {filtered.map((skill) => {
    const TechIcon = getTechIcon(skill);
    return <motion.div
      key={skill.id}
      layout={animationsEnabled ? "position" : false}
      initial={animationsEnabled ? { opacity: 0, y: 10, scale: 0.96 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={animationsEnabled ? { opacity: 0, scale: 0.94 } : void 0}
      transition={{
        layout: MOTION_SPRING.gentle,
        duration: 0.24,
        ease: MOTION_EASE.cinematic
      }}
    >
                    <TiltCard
      enableTilt
      className="group h-full rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/88 dark:bg-[#12192B]/84 p-5 hover:border-[#8B5CF6]/70 hover:shadow-lg hover:shadow-[#8B5CF6]/12 transition-all duration-200"
    >
                      <div className="flex flex-col justify-between gap-3 h-full">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-2 text-[#7C3AED] dark:text-[#22D3EE] font-medium">
                              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#8B5CF6]/10 dark:bg-[#22D3EE]/12 border border-[#8B5CF6]/20 dark:border-[#22D3EE]/20 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6">
                                <TechIcon className="w-3.5 h-3.5" aria-hidden="true" />
                              </span>
                              <span>{skill.category}</span>
                            </span>
                            {skill.level && <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                {skill.level}
                              </span>}
                          </div>
                          <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white mt-2.5 group-hover:text-[#7C3AED] dark:group-hover:text-[#C4B5FD] transition-colors">
                            {skill.name}
                          </h3>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                          {skill.description}
                        </p>

                        <div
      aria-hidden="true"
      className="h-px w-full bg-gradient-to-r from-[#8B5CF6]/40 via-[#22D3EE]/35 to-transparent scale-x-50 origin-left group-hover:scale-x-100 transition-transform duration-300"
    />
                      </div>
                    </TiltCard>
                  </motion.div>;
  })}
            </AnimatePresence>
          </div>}
      </div>
    </section>;
}
export {
  SkillsSection
};
