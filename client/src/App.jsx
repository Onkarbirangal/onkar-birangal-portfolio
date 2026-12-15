import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { PortfolioProvider } from "./context/PortfolioContext";
import { ThemeProvider } from "./context/ThemeContext";
import { HomePage } from "./pages/HomePage";
import {
  CinematicPageLoader,
  FloatingBackToTop,
  InteractiveCursor,
  MotionProvider,
  PageTransition,
  ScrollProgressBar,
  SmoothScrollProvider,
  smoothScrollTo
} from "./components/animations";
import { OfflineIndicator } from "./components/PWAInstallButton";
const LazyProjectDetailPage = lazy(
  () => import("./pages/ProjectDetailPage").then((m) => ({ default: m.ProjectDetailPage }))
);
const LazyAdminLoginPage = lazy(
  () => import("./pages/admin/AdminLoginPage").then((m) => ({ default: m.AdminLoginPage }))
);
const LazyAdminDashboardPage = lazy(
  () => import("./pages/admin/AdminDashboardPage").then((m) => ({ default: m.AdminDashboardPage }))
);
const LazyNotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const LazyCommandPalette = lazy(
  () => import("./components/CommandPalette").then((m) => ({ default: m.CommandPalette }))
);
const LazyOnkarAIChat = lazy(
  () => import("./components/ai/OnkarAIChat").then((m) => ({ default: m.OnkarAIChat }))
);
function RouteLoadingFallback() {
  return <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#070A13] flex items-center justify-center p-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#8B5CF6]/30 border-t-[#22D3EE] animate-spin" />
        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">Loading view...</p>
      </div>
    </div>;
}
const SECTION_ROUTE_SLUGS = [
  "about",
  "skills",
  "services",
  "projects",
  "education",
  "training",
  "github",
  "achievements",
  "blog",
  "resume",
  "contact"
];
const SECTION_ROUTE_PATHS = new Set(SECTION_ROUTE_SLUGS.map((slug) => `/${slug}`));
function ScrollRestorationHandler() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const targetSelector = hash.startsWith("#") ? hash : `#${hash}`;
      const timer = window.setTimeout(() => {
        smoothScrollTo(targetSelector, -72);
      }, 90);
      return () => window.clearTimeout(timer);
    }
    if (SECTION_ROUTE_PATHS.has(pathname)) {
      return void 0;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
    return void 0;
  }, [pathname, hash]);
  return null;
}
function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  return <>
      <SmoothScrollProvider />
      <ScrollRestorationHandler />
      {!isAdminRoute && <ScrollProgressBar />}
      {!isAdminRoute && <InteractiveCursor />}
      {!isAdminRoute && <CinematicPageLoader />}

      <PageTransition>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            {SECTION_ROUTE_SLUGS.map((slug) => (
              <Route
                key={slug}
                path={`/${slug}`}
                element={<HomePage initialSection={slug} />}
              />
            ))}
            <Route path="/projects/:slug" element={<LazyProjectDetailPage />} />
            <Route path="/admin/login" element={<LazyAdminLoginPage />} />
            <Route path="/admin/dashboard" element={<LazyAdminDashboardPage section="dashboard" />} />
            <Route path="/admin/profile" element={<LazyAdminDashboardPage section="profile" />} />
            <Route path="/admin/projects" element={<LazyAdminDashboardPage section="projects" />} />
            <Route path="/admin/skills" element={<LazyAdminDashboardPage section="skills" />} />
            <Route path="/admin/education" element={<LazyAdminDashboardPage section="education" />} />
            <Route path="/admin/training" element={<LazyAdminDashboardPage section="training" />} />
            <Route path="/admin/experience" element={<LazyAdminDashboardPage section="experience" />} />
            <Route path="/admin/achievements" element={<LazyAdminDashboardPage section="achievements" />} />
            <Route path="/admin/messages" element={<LazyAdminDashboardPage section="messages" />} />
            <Route path="/admin/resume" element={<LazyAdminDashboardPage section="resume" />} />
            <Route path="/admin/media" element={<LazyAdminDashboardPage section="media" />} />
            <Route path="/admin/analytics" element={<LazyAdminDashboardPage section="analytics" />} />
            <Route path="/admin/seo" element={<LazyAdminDashboardPage section="seo" />} />
            <Route path="/admin/settings" element={<LazyAdminDashboardPage section="settings" />} />
            <Route path="/admin/security" element={<LazyAdminDashboardPage section="security" />} />
            <Route path="/admin/ai-studio" element={<LazyAdminDashboardPage section="ai-studio" />} />
            <Route path="/admin/system" element={<LazyAdminDashboardPage section="system" />} />
            <Route path="/admin/*" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="*" element={<LazyNotFoundPage />} />
          </Routes>
        </Suspense>
      </PageTransition>

      {!isAdminRoute && <FloatingBackToTop />}
      {!isAdminRoute && <Suspense fallback={null}>
          <LazyCommandPalette />
        </Suspense>}
      <Suspense fallback={null}>
        <LazyOnkarAIChat />
      </Suspense>
      <OfflineIndicator />
    </>;
}
function App() {
  return <ThemeProvider>
      <AuthProvider>
        <PortfolioProvider>
          <MotionProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </MotionProvider>
        </PortfolioProvider>
      </AuthProvider>
    </ThemeProvider>;
}
export {
  App as default
};
