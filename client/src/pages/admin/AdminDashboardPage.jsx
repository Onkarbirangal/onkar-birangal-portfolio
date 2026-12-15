import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  Award,
  BarChart3,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  Image,
  Layers,
  LogOut,
  Mail,
  Menu,
  Moon,
  Settings,
  Shield,
  Sparkles,
  Sun,
  User,
  X
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { usePortfolio } from "../../context/PortfolioContext";
import { useTheme } from "../../context/ThemeContext";
import { MOTION_EASE, MOTION_SPRING, useMotion } from "../../components/animations";
import { api } from "../../services/api";
import { AdminOverviewPanel } from "../../components/admin/AdminOverviewPanel";
import { AdminProjectsPanel } from "../../components/admin/AdminProjectsPanel";
import {
  AdminAcademicsPanel,
  AdminProfilePanel,
  AdminSkillsPanel
} from "../../components/admin/AdminContentPanels";
import {
  AdminMessagesPanel,
  AdminResumeAndMediaPanel,
  AdminSettingsPanel
} from "../../components/admin/AdminOperationsPanels";
import { AdminAiStudioPanel } from "../../components/admin/AdminAiStudioPanel";
import { AdminSystemPanel } from "../../components/admin/AdminSystemPanel";
const SIDEBAR_ITEMS = [
  { id: "dashboard", path: "/admin/dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "profile", path: "/admin/profile", label: "Profile & About", icon: User },
  { id: "projects", path: "/admin/projects", label: "Projects", icon: FolderKanban },
  { id: "skills", path: "/admin/skills", label: "Skills", icon: Layers },
  { id: "education", path: "/admin/education", label: "Education", icon: GraduationCap },
  { id: "training", path: "/admin/training", label: "Training", icon: Award },
  { id: "experience", path: "/admin/experience", label: "Experience", icon: Activity },
  { id: "achievements", path: "/admin/achievements", label: "Achievements", icon: Sparkles },
  { id: "messages", path: "/admin/messages", label: "Messages", icon: Mail },
  { id: "resume", path: "/admin/resume", label: "Resume", icon: FileText },
  { id: "media", path: "/admin/media", label: "Media Library", icon: Image },
  { id: "analytics", path: "/admin/analytics", label: "Analytics & Logs", icon: BarChart3 },
  { id: "seo", path: "/admin/seo", label: "SEO", icon: ExternalLink },
  { id: "settings", path: "/admin/settings", label: "Settings", icon: Settings },
  { id: "security", path: "/admin/security", label: "Security", icon: Shield }
];
function AdminDashboardPage({ section = "dashboard" }) {
  const navigate = useNavigate();
  const { isAuthenticated, admin, logout } = useAuth();
  const { refresh: refreshPublicPortfolio } = usePortfolio();
  const { theme, toggleTheme } = useTheme();
  const { animationsEnabled } = useMotion();
  const activeTab = section === "system" ? "analytics" : section;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const loadOverview = useCallback(async () => {
    try {
      setError(null);
      const res = await api.getAdminOverview();
      setOverview(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    if (isAuthenticated) {
      void loadOverview();
    }
  }, [isAuthenticated, loadOverview]);
  const handleDataChanged = async () => {
    await Promise.all([loadOverview(), refreshPublicPortfolio()]);
  };
  const selectSection = (item) => {
    navigate(item.path);
    setSidebarOpen(false);
  };
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  const activeLabel = SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label || "Dashboard";
  return <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#080B14] text-slate-900 dark:text-[#F8FAFC] flex">
      {
    /* Desktop Sidebar */
  }
      <aside className="hidden lg:flex lg:flex-col w-64 border-r border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1220] shrink-0">
        <div className="h-16 px-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
          <span className="font-display text-lg font-bold tracking-tight">OB. Admin</span>
        </div>

        <nav aria-label="Admin sections" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
    const Icon = item.icon;
    const active = activeTab === item.id;
    const unreadCount = item.id === "messages" ? overview?.stats.unreadMessages || 0 : 0;
    return <button
      key={item.id}
      type="button"
      onClick={() => selectSection(item)}
      className={`relative cursor-pointer w-full flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${active ? "text-white" : "text-slate-700 dark:text-[#A1A9BB] hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-950 dark:hover:text-white"}`}
    >
                {active && <motion.span
      layoutId="admin-sidebar-active"
      transition={MOTION_SPRING.snappy}
      className="absolute inset-0 rounded-lg bg-[#8B5CF6] shadow-sm shadow-[#8B5CF6]/25"
    />}
                <span className="relative z-10 inline-flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {unreadCount > 0 && <span className="relative z-10 font-mono text-xs tabular-nums">
                    {unreadCount}
                  </span>}
              </button>;
  })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-white/10 space-y-2 text-xs">
          <p className="text-slate-500 dark:text-slate-400 truncate">{admin?.email}</p>
          <button
    type="button"
    onClick={logout}
    className="cursor-pointer w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-rose-500 hover:text-rose-500 transition-colors"
  >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {
    /* Animated Mobile Sidebar Overlay */
  }
      <AnimatePresence>
        {sidebarOpen && <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.2 }}
    className="fixed inset-0 bg-black/50 backdrop-blur-xs"
    onClick={() => setSidebarOpen(false)}
    aria-hidden="true"
  />
            <motion.aside
    initial={animationsEnabled ? { x: "-100%" } : false}
    animate={{ x: 0 }}
    exit={animationsEnabled ? { x: "-100%" } : void 0}
    transition={{ duration: 0.26, ease: MOTION_EASE.cinematic }}
    className="relative z-10 w-64 max-w-[82vw] bg-white dark:bg-[#0D1220] border-r border-slate-200 dark:border-white/10 flex flex-col"
  >
              <div className="h-16 px-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                <span className="font-display text-lg font-bold">OB. Admin</span>
                <button
    type="button"
    onClick={() => setSidebarOpen(false)}
    aria-label="Close sidebar"
    className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
  >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {SIDEBAR_ITEMS.map((item) => {
    const Icon = item.icon;
    const active = activeTab === item.id;
    return <button
      key={item.id}
      type="button"
      onClick={() => selectSection(item)}
      className={`w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${active ? "bg-[#8B5CF6] text-white" : "text-slate-700 dark:text-[#A1A9BB] hover:bg-slate-100 dark:hover:bg-white/5"}`}
    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>;
  })}
              </nav>
              <div className="p-4 border-t border-slate-200 dark:border-white/10">
                <button
    type="button"
    onClick={logout}
    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-xs"
  >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.aside>
          </div>}
      </AnimatePresence>

      {
    /* Main Workspace */
  }
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#080B14]/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
    type="button"
    onClick={() => setSidebarOpen(true)}
    aria-label="Open admin navigation"
    className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-white/10"
  >
              <Menu className="w-4 h-4" />
            </button>
            <p className="text-sm font-medium text-slate-600 dark:text-[#A1A9BB] truncate">
              Admin <span className="mx-1.5 text-slate-400">/</span>
              <span className="text-slate-950 dark:text-white">{activeLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.92 } : void 0}
    onClick={toggleTheme}
    aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
    className="cursor-pointer p-2 rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#8B5CF6] transition-colors"
  >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
    key={theme}
    initial={animationsEnabled ? { opacity: 0, rotate: -45 } : false}
    animate={{ opacity: 1, rotate: 0 }}
    exit={animationsEnabled ? { opacity: 0, rotate: 45 } : void 0}
    transition={{ duration: 0.16 }}
    className="inline-flex"
  >
                  {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
            <Link
    to="/"
    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-xs sm:text-sm font-medium hover:border-[#8B5CF6] transition-colors whitespace-nowrap shrink-0"
  >
              <span>View Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {loading ? <div className="space-y-4">
              <div className="h-8 w-48 rounded-lg bg-slate-200 dark:bg-[#141C2E] animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="h-28 rounded-xl bg-slate-200 dark:bg-[#141C2E] animate-pulse" />
                <div className="h-28 rounded-xl bg-slate-200 dark:bg-[#141C2E] animate-pulse" />
                <div className="h-28 rounded-xl bg-slate-200 dark:bg-[#141C2E] animate-pulse" />
              </div>
              <div className="h-64 rounded-xl bg-slate-200 dark:bg-[#141C2E] animate-pulse" />
            </div> : error || !overview ? <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-700 dark:text-rose-300">
              {error || "Unable to load dashboard state."}
            </div> : <AnimatePresence mode="wait">
              <motion.div
    key={activeTab}
    initial={animationsEnabled ? { opacity: 0, y: 10 } : false}
    animate={{ opacity: 1, y: 0 }}
    exit={animationsEnabled ? { opacity: 0, y: -6 } : void 0}
    transition={{ duration: 0.2, ease: MOTION_EASE.cinematic }}
  >
                {activeTab === "dashboard" && <AdminOverviewPanel stats={overview.stats} />}
                {activeTab === "profile" && <AdminProfilePanel profile={overview.profile} onChanged={handleDataChanged} />}
                {activeTab === "projects" && <AdminProjectsPanel projects={overview.projects} onChanged={handleDataChanged} />}
                {activeTab === "skills" && <AdminSkillsPanel skills={overview.skills} onChanged={handleDataChanged} />}
                {(activeTab === "education" || activeTab === "training" || activeTab === "experience" || activeTab === "achievements") && <AdminAcademicsPanel
    education={overview.education}
    training={overview.training}
    experience={overview.experience}
    achievements={overview.achievements}
    onChanged={handleDataChanged}
  />}
                {activeTab === "messages" && <AdminMessagesPanel messages={overview.messages} onChanged={handleDataChanged} />}
                {(activeTab === "resume" || activeTab === "media") && <AdminResumeAndMediaPanel
    resume={overview.resume}
    media={overview.media}
    onChanged={handleDataChanged}
  />}
                {activeTab === "ai-studio" && <AdminAiStudioPanel
    profile={overview.profile}
    projects={overview.projects}
    settings={overview.settings}
    aiStatus={overview.aiStatus}
    aiUsageLogs={overview.aiUsageLogs}
    onChanged={handleDataChanged}
  />}
                {activeTab === "analytics" && <AdminSystemPanel
    stats={overview.stats}
    activityLogs={overview.activityLogs}
    aiStatus={overview.aiStatus}
  />}
                {(activeTab === "seo" || activeTab === "settings" || activeTab === "security") && <AdminSettingsPanel settings={overview.settings} onChanged={handleDataChanged} />}
              </motion.div>
            </AnimatePresence>}
        </main>
      </div>
    </div>;
}
export {
  AdminDashboardPage
};
