import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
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
import { ExternalLink, GitFork, Github, Star } from "lucide-react";
import { api } from "../../services/api";
import { useTheme } from "../../context/ThemeContext";
import {
  AnimatedCounter,
  MOTION_EASE,
  ScrollReveal,
  SectionBackdropAccent,
  TextReveal,
  TiltCard,
  computeGitHubLanguageBreakdown,
  computeGitHubUpdateActivity,
  useMotion
} from "../animations";
const LANG_COLORS = ["#8B5CF6", "#22D3EE", "#6366F1", "#10B981", "#F59E0B", "#EC4899"];
function GitHubAndAchievementsSection({
  profile,
  achievements
}) {
  const { animationsEnabled } = useMotion();
  const { theme } = useTheme();
  const [github, setGithub] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    api.getGitHub().then((res) => {
      if (active) setGithub(res);
    }).catch(() => {
      if (active) setGithub(null);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [profile.githubUsername]);
  const languageStats = useMemo(
    () => github ? computeGitHubLanguageBreakdown(github.repositories) : [],
    [github]
  );
  const updateActivity = useMemo(
    () => github ? computeGitHubUpdateActivity(github.repositories) : [],
    [github]
  );
  const isDark = theme === "dark";
  return <section
    id="github"
    className="relative overflow-hidden py-16 lg:py-24 border-b border-slate-200/80 dark:border-white/10 scroll-mt-16"
  >
      <SectionBackdropAccent variant="cyan" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
        {
    /* GitHub Section */
  }
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <TextReveal
    as="p"
    mode="scramble"
    text="08. Open Source & GitHub"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
              <TextReveal
    as="h2"
    mode="words"
    text="Public Repositories & Code Activity"
    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white"
  />
            </div>

            <a
    href={profile.githubUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#12192B]/85 text-sm font-medium text-slate-900 dark:text-white hover:border-[#8B5CF6] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0"
  >
              <Github className="w-4 h-4" />
              <span>View GitHub Profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {loading ? <div className="space-y-6">
              <div className="h-20 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#141C2E]/60 animate-pulse" />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="h-56 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#141C2E]/60 animate-pulse" />
                <div className="h-56 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#141C2E]/60 animate-pulse" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, idx) => <div
    key={idx}
    className="h-40 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#141C2E]/60 animate-pulse"
  />)}
              </div>
            </div> : github ? <motion.div
    initial={animationsEnabled ? { opacity: 0, y: 12 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.36, ease: MOTION_EASE.cinematic }}
    className="space-y-6"
  >
              {
    /* Compact Profile Summary Bar */
  }
              <ScrollReveal>
                <TiltCard
    enableTilt={false}
    className="rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/85 dark:bg-[#12192B]/82 p-5"
  >
                  <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
                    <div className="flex items-center gap-3">
                      <Github className="w-5 h-5 text-slate-900 dark:text-white shrink-0" />
                      <div>
                        <p className="font-semibold text-slate-950 dark:text-white">
                          @{github.profile.login}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {github.source === "live" ? "Synced via GitHub Public API" : "Showing verified public repository snapshot"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 font-mono text-xs sm:text-sm tabular-nums text-slate-700 dark:text-slate-300">
                      <span>
                        <AnimatedCounter value={github.profile.public_repos} /> Public Repos
                      </span>
                      {github.source === "live" && <>
                          <span>
                            <AnimatedCounter value={github.profile.followers} /> Followers
                          </span>
                          <span>
                            <AnimatedCounter value={github.profile.following} /> Following
                          </span>
                        </>}
                    </div>
                  </div>
                </TiltCard>
              </ScrollReveal>

              {
    /* Real-Data GitHub Repository Analytics (computed strictly from fetched repositories) */
  }
              {(languageStats.length > 0 || updateActivity.length > 0) && <div
    data-testid="github-analytics-charts"
    className="grid grid-cols-1 lg:grid-cols-2 gap-5"
  >
                  {languageStats.length > 0 && <ScrollReveal>
                      <div className="h-full rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/88 dark:bg-[#111829]/85 p-5 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                              Repository Language Distribution
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Primary languages across {github.repositories.length} public
                              repositories
                            </p>
                          </div>
                        </div>
                        <div className="h-44 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
    data={languageStats}
    margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
  >
                              <CartesianGrid
    strokeDasharray="3 3"
    vertical={false}
    stroke={isDark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.08)"}
  />
                              <XAxis
    dataKey="language"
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
    formatter={(val) => [`${val} repos`, "Repositories"]}
  />
                              <Bar
    dataKey="repos"
    radius={[6, 6, 0, 0]}
    maxBarSize={38}
    isAnimationActive={animationsEnabled}
  >
                                {languageStats.map((entry, idx) => <Cell
    key={entry.language}
    fill={LANG_COLORS[idx % LANG_COLORS.length]}
  />)}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </ScrollReveal>}

                  {updateActivity.length > 0 && <ScrollReveal delay={0.06}>
                      <div className="h-full rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/88 dark:bg-[#111829]/85 p-5 space-y-4">
                        <div>
                          <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                            Repository Update Cadence
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Recorded public repository updates grouped by month
                          </p>
                        </div>
                        <div className="h-44 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
    data={updateActivity}
    margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
  >
                              <CartesianGrid
    strokeDasharray="3 3"
    vertical={false}
    stroke={isDark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.08)"}
  />
                              <XAxis
    dataKey="period"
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
      fill: isDark ? "rgba(34, 211, 238, 0.12)" : "rgba(6, 182, 212, 0.08)"
    }}
    contentStyle={{
      backgroundColor: isDark ? "#0D1322" : "#FFFFFF",
      border: isDark ? "1px solid rgba(255,255,255,0.14)" : "1px solid rgba(15,23,42,0.12)",
      borderRadius: "10px",
      color: isDark ? "#F8FAFC" : "#0F172A",
      fontSize: "12px"
    }}
    formatter={(val) => [`${val} updated`, "Repositories"]}
  />
                              <Bar
    dataKey="repositories"
    fill="#22D3EE"
    radius={[6, 6, 0, 0]}
    maxBarSize={38}
    isAnimationActive={animationsEnabled}
  />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </ScrollReveal>}
                </div>}

              {
    /* Repository Grid */
  }
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {github.repositories.slice(0, 6).map((repo, idx) => <ScrollReveal key={repo.id} delay={idx * 0.045} direction="scale">
                    <TiltCard
    enableTilt
    className="group h-full rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/85 dark:bg-[#12192B]/82 hover:border-[#8B5CF6]/70 hover:shadow-lg hover:shadow-[#8B5CF6]/12 transition-all duration-200"
  >
                      <a
    href={repo.html_url}
    target="_blank"
    rel="noopener noreferrer"
    className="h-full p-5 flex flex-col justify-between gap-4"
  >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white group-hover:text-[#8B5CF6] dark:group-hover:text-[#22D3EE] transition-colors truncate">
                              {repo.name}
                            </h3>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A1A9BB] line-clamp-3 leading-relaxed">
                            {repo.description || "Repository source code on GitHub."}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          <span className="text-[#7C3AED] dark:text-[#22D3EE]">
                            {repo.language || "Code"}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1">
                              <Star className="w-3 h-3" aria-hidden="true" />
                              {repo.stargazers_count}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <GitFork className="w-3 h-3" aria-hidden="true" />
                              {repo.forks_count}
                            </span>
                          </div>
                        </div>
                      </a>
                    </TiltCard>
                  </ScrollReveal>)}
              </div>
            </motion.div> : <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#12192B]/85 p-8 text-center">
              <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
                Visit{" "}
                <a
    href={profile.githubUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="text-[#8B5CF6] underline"
  >
                  github.com/{profile.githubUsername}
                </a>{" "}
                to browse all public repositories.
              </p>
            </div>}
        </div>

        {
    /* Verified Achievements */
  }
        <div
    id="achievements"
    className="space-y-8 pt-6 border-t border-slate-200/80 dark:border-white/10 scroll-mt-20"
  >
          <div className="max-w-2xl space-y-2">
            <TextReveal
    as="p"
    mode="scramble"
    text="09. Milestones & Achievements"
    className="text-sm font-medium text-[#7C3AED] dark:text-[#22D3EE]"
  />
            <TextReveal
    as="h3"
    mode="words"
    text="Verified Engineering & Academic Accomplishments"
    className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white"
  />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {achievements.map((ach, idx) => <ScrollReveal key={ach.id} delay={idx * 0.04}>
                <TiltCard
    enableTilt={false}
    className="h-full rounded-xl border border-slate-200/90 dark:border-white/12 bg-white/85 dark:bg-[#12192B]/82 p-5 hover:border-[#8B5CF6]/65 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#8B5CF6]/10 transition-all duration-200"
  >
                  <article className="space-y-2">
                    <p className="text-xs font-mono text-[#7C3AED] dark:text-[#22D3EE]">
                      {ach.category}
                    </p>
                    <h4 className="font-display text-base font-semibold text-slate-950 dark:text-white leading-snug">
                      {ach.title}
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                      {ach.description}
                    </p>
                  </article>
                </TiltCard>
              </ScrollReveal>)}
          </div>
        </div>
      </div>
    </section>;
}
export {
  GitHubAndAchievementsSection
};
