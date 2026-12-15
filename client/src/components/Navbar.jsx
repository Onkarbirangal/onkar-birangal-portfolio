import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Monitor, Moon, Sun, X } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import { useTheme } from "../context/ThemeContext";
import {
  MOTION_EASE,
  MOTION_SPRING,
  MagneticButton,
  smoothScrollTo,
  useMotion
} from "./animations";
const NAV_ITEMS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "blog", label: "Blog" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" }
];
function Navbar({ onDownloadResume } = {}) {
  const { data } = usePortfolio();
  const { themeMode, setThemeMode } = useTheme();
  const { animationsEnabled } = useMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const brandMark = data?.settings.brandMark || data?.profile.shortName || "OB.";
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (location.pathname !== "/") return;
      if (window.scrollY < 160) {
        setActiveId("");
        return;
      }
      let current = "";
      let closestTop = -Infinity;
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= 180 && top > closestTop) {
          closestTop = top;
          current = item.id;
        }
      }
      setActiveId(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [location.pathname]);
  const handleSectionClick = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname !== "/") {
      navigate(`/#${sectionId}`);
      window.setTimeout(() => {
        smoothScrollTo(sectionId);
      }, 140);
      return;
    }
    smoothScrollTo(sectionId);
  };
  const handleResumeAction = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    if (typeof onDownloadResume === "function") {
      onDownloadResume();
      return;
    }
    handleSectionClick("resume");
  };
  return <motion.header
    initial={animationsEnabled ? { opacity: 0, y: -12 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.36, ease: MOTION_EASE.cinematic }}
    className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? "md:pt-2.5 md:px-4" : ""}`}
  >
      <div
    className={`relative mx-auto transition-all duration-300 ${scrolled ? "max-w-5xl md:rounded-2xl bg-white/92 dark:bg-[#0D1425]/88 backdrop-blur-xl border-b md:border border-slate-200/85 dark:border-white/12 shadow-lg shadow-slate-900/6 dark:shadow-black/45 overflow-hidden" : "max-w-full bg-white/82 dark:bg-[#070A13]/78 backdrop-blur-md border-b border-transparent"}`}
  >
        <div
    className={`max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-8 transition-[height] duration-300 ${scrolled ? "h-14" : "h-16"}`}
  >
          {
    /* Zone 1: Brand Wordmark with subtle magnetic feel */
  }
          <MagneticButton strength={0.14}>
            <Link
    to="/"
    onClick={() => {
      setMobileOpen(false);
      smoothScrollTo(0);
    }}
    className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B5CF6]"
  >
              {brandMark}
            </Link>
          </MagneticButton>

          {
    /* Zone 2: Concise single-line nav links with magnetic hover & spring active indicator */
  }
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
    const isActive = location.pathname === "/" && activeId === item.id;
    return <MagneticButton key={item.id} strength={0.14}>
                  <a
      href={`/#${item.id}`}
      onClick={(e) => {
        e.preventDefault();
        handleSectionClick(item.id);
      }}
      className={`relative inline-block text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 pb-1 ${isActive ? "text-slate-950 dark:text-white" : "link-underline-slide text-slate-600 dark:text-[#A1A9BB] hover:text-slate-950 dark:hover:text-white"}`}
    >
                    <span>{item.label}</span>
                    {isActive && <motion.span
      layoutId="nav-active-underline"
      transition={MOTION_SPRING.snappy}
      className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4]"
    />}
                  </a>
                </MagneticButton>;
  })}
          </nav>

          {
    /* Zone 3: Magnetic primary CTA + animated mobile drawer toggle */
  }
          <div className="flex items-center gap-3 shrink-0">
            <MagneticButton strength={0.18} className="hidden sm:inline-block">
              <motion.a
    whileHover={animationsEnabled ? { y: -1 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.96 } : void 0}
    href="/#resume"
    onClick={handleResumeAction}
    title="Download or view Onkar's resume"
    className="group relative overflow-hidden inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg bg-[#8B5CF6] text-white hover:bg-[#7C3AED] shadow-sm shadow-[#8B5CF6]/25 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6]"
  >
                <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-600 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
  />
                <span className="relative z-10">Resume</span>
              </motion.a>
            </MagneticButton>

            <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.92 } : void 0}
    onClick={() => setMobileOpen((prev) => !prev)}
    aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
    aria-expanded={mobileOpen}
    className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 dark:border-white/15 text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
  >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
    key={mobileOpen ? "close" : "menu"}
    initial={animationsEnabled ? { opacity: 0, rotate: -60, scale: 0.7 } : false}
    animate={{ opacity: 1, rotate: 0, scale: 1 }}
    exit={animationsEnabled ? { opacity: 0, rotate: 60, scale: 0.7 } : void 0}
    transition={{ duration: 0.16 }}
  >
                  {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {scrolled && animationsEnabled && <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden"
  >
            <span className="block h-full w-1/4 bg-gradient-to-r from-transparent via-[#22D3EE]/85 to-transparent animate-section-beam" />
          </div>}
      </div>

      {
    /* Smooth Animated Mobile Navigation Drawer */
  }
      <AnimatePresence>
        {mobileOpen && <motion.nav
    key="mobile-drawer"
    aria-label="Mobile navigation"
    initial={animationsEnabled ? { opacity: 0, height: 0 } : false}
    animate={{ opacity: 1, height: "auto" }}
    exit={animationsEnabled ? { opacity: 0, height: 0 } : void 0}
    transition={{ duration: 0.24, ease: MOTION_EASE.cinematic }}
    className="md:hidden overflow-hidden border-t border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0D1220]/95 backdrop-blur-md"
  >
            <div className="px-4 py-4 space-y-1">
              {NAV_ITEMS.map((item, idx) => <motion.a
    key={item.id}
    href={`/#${item.id}`}
    initial={animationsEnabled ? { opacity: 0, x: -12 } : false}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.22, delay: idx * 0.035, ease: MOTION_EASE.cinematic }}
    onClick={(e) => {
      e.preventDefault();
      handleSectionClick(item.id);
    }}
    className={`block px-3 py-3 rounded-lg text-base font-medium transition-colors ${activeId === item.id ? "bg-[#8B5CF6]/12 text-[#7C3AED] dark:text-[#22D3EE]" : "text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/5"}`}
  >
                  {item.label}
                </motion.a>)}
              <div className="pt-2 pb-1">
                <div
    role="group"
    aria-label="Color theme"
    className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10"
  >
                  {[
    { id: "dark", label: "Dark", Icon: Moon },
    { id: "light", label: "Light", Icon: Sun },
    { id: "system", label: "System", Icon: Monitor }
  ].map(({ id, label, Icon }) => {
    const active = themeMode === id;
    return <button
      key={id}
      type="button"
      onClick={() => setThemeMode(id)}
      aria-pressed={active}
      className={`cursor-pointer inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-colors ${active ? "bg-[#8B5CF6] text-white shadow-sm" : "text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10"}`}
    >
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{label}</span>
                      </button>;
  })}
                </div>
              </div>
              <motion.a
    href="/#resume"
    initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.22, delay: 0.18 }}
    onClick={handleResumeAction}
    className="block mt-2 px-4 py-3 text-center rounded-lg text-sm font-medium bg-[#8B5CF6] text-white hover:bg-[#7C3AED] transition-colors"
  >
                View &amp; Download Resume
              </motion.a>
            </div>
          </motion.nav>}
      </AnimatePresence>
    </motion.header>;
}
export {
  Navbar
};
