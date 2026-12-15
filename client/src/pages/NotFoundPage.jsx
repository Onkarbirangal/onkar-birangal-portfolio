import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, Command, Compass, FolderKanban, Home, Mail, Terminal } from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import {
  MOTION_EASE,
  MagneticButton,
  ParticleBackground,
  TiltCard,
  useMotion
} from "../components/animations";
import { updateDocumentSeo } from "../utils/seo";
const QUICK_ROUTES = [
  { label: "Home Overview", to: "/", icon: Home, description: "Return to the main portfolio experience" },
  { label: "Project Portfolio", to: "/#projects", icon: FolderKanban, description: "Explore live Django, FastAPI & MERN builds" },
  { label: "Technical Skills", to: "/#skills", icon: Terminal, description: "Inspect the interactive technology orbit" },
  { label: "Contact Onkar", to: "/#contact", icon: Mail, description: "Send a message or collaborate directly" }
];
function NotFoundPage() {
  const location = useLocation();
  const { animationsEnabled } = useMotion();
  useEffect(() => {
    updateDocumentSeo({
      title: "404 \u2014 Page Not Found | Onkar Ravindra Birangal",
      description: "The requested portfolio route could not be found. Return to the main showcase or explore projects.",
      canonicalPath: location.pathname
    });
  }, [location.pathname]);
  return <div className="relative min-h-screen bg-[#F8FAFC] dark:bg-[#070A13] text-slate-900 dark:text-[#F8FAFC] flex flex-col">
      <ParticleBackground />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-16 lg:py-24">
          <motion.div
    initial={animationsEnabled ? { opacity: 0, y: 18 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.42, ease: MOTION_EASE.cinematic }}
    className="w-full max-w-2xl space-y-8"
  >
            <TiltCard
    enableTilt={false}
    accentBorder
    className="rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/94 dark:bg-[#101728]/92 p-7 sm:p-10 shadow-2xl shadow-slate-900/10 dark:shadow-black/40 text-center space-y-6"
  >
              <div className="flex justify-center">
                <p className="inline-flex items-center gap-2 font-mono text-xs tracking-wide text-[#7C3AED] dark:text-[#22D3EE]">
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>HTTP 404 · Route Not Found</span>
                </p>
              </div>

              <div className="space-y-2">
                <p
    aria-hidden="true"
    className="font-display text-6xl sm:text-8xl font-bold tracking-tighter bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#22D3EE] bg-clip-text text-transparent select-none"
  >
                  404
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tracking-tight">
                  Coordinates Outside This Portfolio
                </h1>
                <p className="text-sm sm:text-base text-slate-600 dark:text-[#A1A9BB] max-w-lg mx-auto leading-relaxed">
                  The route{" "}
                  <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.08] text-[#7C3AED] dark:text-[#67E8F9] break-all">
                    {location.pathname}
                  </code>{" "}
                  doesn&apos;t match an active page. Use the shortcuts below or press{" "}
                  <span className="font-mono text-xs">Ctrl + K</span> to jump anywhere instantly.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <MagneticButton>
                  <Link
    to="/"
    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] shadow-md shadow-[#8B5CF6]/25 transition-colors"
  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Return Home</span>
                  </Link>
                </MagneticButton>

                <button
    type="button"
    onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#141C2E] text-sm font-medium text-slate-900 dark:text-white hover:border-[#22D3EE] transition-colors"
  >
                  <Command className="w-4 h-4 text-[#22D3EE]" aria-hidden="true" />
                  <span>Open Command Palette</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-200/80 dark:border-white/10 text-left">
                {QUICK_ROUTES.map((item) => {
    const Icon = item.icon;
    return <Link
      key={item.to}
      to={item.to}
      className="group flex items-start gap-3 p-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 bg-slate-50/75 dark:bg-[#0B1120]/75 hover:border-[#8B5CF6]/65 transition-colors"
    >
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#8B5CF6]/12 dark:bg-[#22D3EE]/12 text-[#7C3AED] dark:text-[#22D3EE] shrink-0">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[#7C3AED] dark:group-hover:text-[#22D3EE] transition-colors">
                          {item.label}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </Link>;
  })}
              </div>
            </TiltCard>
          </motion.div>
        </main>
        <Footer />
      </div>
    </div>;
}
export {
  NotFoundPage as default
};
