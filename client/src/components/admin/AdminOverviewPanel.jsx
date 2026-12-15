import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { AnimatedCounter, MOTION_EASE, useMotion } from "../animations";
function AdminOverviewPanel({ stats }) {
  const { animationsEnabled } = useMotion();
  const kpis = [
    { label: "Total Projects", value: stats.totalProjects, sub: `${stats.publishedProjects} published` },
    { label: "Technical Skills", value: stats.totalSkills, sub: "Categorized" },
    { label: "Contact Messages", value: stats.totalMessages, sub: `${stats.unreadMessages} unread` },
    { label: "Website Visits", value: stats.websiteVisits, sub: "Tracked sessions" },
    { label: "Project Views", value: stats.projectViews, sub: "Detail page opens" },
    { label: "Resume Downloads", value: stats.resumeDownloads, sub: "Tracked downloads" },
    {
      label: "AI Requests",
      value: stats.totalAiRequests || 0,
      sub: `${stats.aiRequestsToday || 0} recorded today`
    }
  ];
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Dashboard Overview
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
            Live metrics directly from your{" "}
            <span className="font-mono">
              {stats.storageMode === "mongodb" ? "MongoDB (onkar_portfolio)" : "Local JSON Store"}
            </span>
          </p>
        </div>
      </div>

      {
    /* KPI Grid with staggered entrance & numeric counters */
  }
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi, idx) => <motion.div
    key={kpi.label}
    initial={animationsEnabled ? { opacity: 0, y: 12 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{
      duration: 0.32,
      delay: Math.min(idx * 0.04, 0.24),
      ease: MOTION_EASE.cinematic
    }}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 hover:border-[#8B5CF6]/55 transition-colors"
  >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{kpi.label}</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white mt-1.5 tabular-nums">
              <AnimatedCounter value={kpi.value} />
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{kpi.sub}</p>
          </motion.div>)}
      </div>

      {
    /* Charts & Recent Activity */
  }
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <motion.div
    initial={animationsEnabled ? { opacity: 0, y: 14 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.38, delay: 0.12, ease: MOTION_EASE.cinematic }}
    className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 space-y-4"
  >
          <div>
            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Recorded Traffic &amp; Interactions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Daily counts of real visits, project views, resume downloads, and contact submissions
            </p>
          </div>

          {stats.dailySeries.length === 0 ? <div className="h-64 flex items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-white/15 text-sm text-slate-500 dark:text-slate-400 px-4 text-center">
              No analytics events recorded yet. Visits, project views, resume downloads, and contact
              submissions will appear here automatically.
            </div> : <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.dailySeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94A3B8" }} />
                  <Tooltip
    cursor={{ fill: "rgba(139, 92, 246, 0.10)" }}
    contentStyle={{
      backgroundColor: "#101625",
      border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: "8px",
      color: "#F8FAFC",
      fontSize: "12px"
    }}
  />
                  <Bar
    dataKey="visits"
    name="Visits"
    fill="#8B5CF6"
    radius={[4, 4, 0, 0]}
    maxBarSize={44}
    isAnimationActive={animationsEnabled}
  />
                  <Bar
    dataKey="projectViews"
    name="Project Views"
    fill="#06B6D4"
    radius={[4, 4, 0, 0]}
    maxBarSize={44}
    isAnimationActive={animationsEnabled}
  />
                  <Bar
    dataKey="contacts"
    name="Contacts"
    fill="#10B981"
    radius={[4, 4, 0, 0]}
    maxBarSize={44}
    isAnimationActive={animationsEnabled}
  />
                </BarChart>
              </ResponsiveContainer>
            </div>}
        </motion.div>

        <motion.div
    initial={animationsEnabled ? { opacity: 0, y: 14 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.38, delay: 0.16, ease: MOTION_EASE.cinematic }}
    className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 space-y-4"
  >
          <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Recent Admin &amp; Site Activity
          </h3>
          {stats.recentActivity.length === 0 ? <p className="text-sm text-slate-500 dark:text-slate-400">
              Changes made in the dashboard and new contact messages will be logged here.
            </p> : <ul className="divide-y divide-slate-200 dark:divide-white/10 text-sm">
              {stats.recentActivity.slice(0, 7).map((act) => <li key={act.id} className="py-2.5 first:pt-0 last:pb-0">
                  <p className="font-medium text-slate-900 dark:text-white">
                    {act.action} {act.entity}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-[#A1A9BB] truncate">
                    {act.details}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                    {new Date(act.timestamp).toLocaleString()}
                  </p>
                </li>)}
            </ul>}
        </motion.div>
      </div>
    </div>;
}
export {
  AdminOverviewPanel
};
