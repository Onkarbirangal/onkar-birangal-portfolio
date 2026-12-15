import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform
} from "motion/react";
import {
  ArrowRight,
  Clock,
  Code2,
  Command,
  Cpu,
  Database,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Monitor,
  Moon,
  Phone,
  Server,
  ShieldCheck,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
  Zap
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import {
  AnimatedCounter,
  CinematicWaveBackdrop,
  FloatingElements,
  MOTION_EASE,
  MagneticButton,
  MorphingShape,
  MotionSettings,
  SpotlightEffect,
  TextReveal,
  TiltCard,
  playUiSound,
  smoothScrollTo,
  useMotion
} from "../animations";
import { StaticDeveloperOrbFallback } from "../animations/StaticDeveloperOrbFallback";
import { DeveloperTerminalModal } from "../DeveloperTerminalModal";
import { PWAInstallButton } from "../PWAInstallButton";
import { formatPuneLocalTime } from "../../utils/terminalEngine";
const LazyHeroDeveloperOrb = lazy(() => import("../animations/HeroDeveloperOrb"));
const CORE_ANIMATED_ROLES = [
  "Full-Stack Developer",
  "MERN Stack Developer",
  "Python Developer",
  "Django Developer",
  "Web Application Developer",
  "Software Developer"
];
function useTypingRotator(roles, enabled) {
  const safeRoles = roles.length > 0 ? roles : CORE_ANIMATED_ROLES;
  const [roleIndex, setRoleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    if (!enabled) {
      setCharIndex(safeRoles[0].length);
      return;
    }
    const current = safeRoles[roleIndex % safeRoles.length];
    let delay = deleting ? 32 : 58;
    if (!deleting && charIndex === current.length) {
      delay = 1850;
    } else if (deleting && charIndex === 0) {
      delay = 240;
    }
    const timer = window.setTimeout(() => {
      if (!deleting && charIndex < current.length) {
        setCharIndex((c) => c + 1);
      } else if (!deleting && charIndex === current.length) {
        setDeleting(true);
      } else if (deleting && charIndex > 0) {
        setCharIndex((c) => c - 1);
      } else {
        setDeleting(false);
        setRoleIndex((idx) => (idx + 1) % safeRoles.length);
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [charIndex, deleting, enabled, roleIndex, safeRoles]);
  return safeRoles[roleIndex % safeRoles.length].slice(0, charIndex);
}
const CORE_STACK_MARKS = [
  { label: "Python", icon: Terminal, tone: "text-[#06B6D4]" },
  { label: "Django / DRF", icon: Server, tone: "text-[#8B5CF6]" },
  { label: "FastAPI", icon: Zap, tone: "text-[#3B82F6]" },
  { label: "React.js", icon: Code2, tone: "text-[#22D3EE]" },
  { label: "Node.js", icon: Cpu, tone: "text-[#A78BFA]" },
  { label: "MongoDB", icon: Database, tone: "text-[#8B5CF6]" }
];
const TERMINAL_PREVIEW_LINES = [
  "building digital experiences",
  "python manage.py check --deploy",
  "npm run build && vercel --prod",
  "fastapi dev api/main.py --port 8000"
];
function LiveTerminalCommandBar({ animationsEnabled, onOpenTerminal }) {
  const [cmdIdx, setCmdIdx] = useState(0);
  useEffect(() => {
    if (!animationsEnabled) return;
    const timer = window.setInterval(() => {
      setCmdIdx((prev) => (prev + 1) % TERMINAL_PREVIEW_LINES.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [animationsEnabled]);
  const currentCommand = TERMINAL_PREVIEW_LINES[cmdIdx % TERMINAL_PREVIEW_LINES.length];
  return <button
    type="button"
    onClick={onOpenTerminal}
    data-testid="hero-terminal-trigger"
    aria-label="Open interactive developer terminal"
    title="Click to launch interactive developer terminal"
    className="group cursor-pointer w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-100/85 dark:bg-[#070A13]/85 hover:border-[#06B6D4]/65 transition-colors text-left overflow-hidden"
  >
      <Terminal className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#06B6D4] shrink-0" aria-hidden="true" />
      <div className="relative flex-1 min-w-0 h-4 overflow-hidden font-mono text-[11px] text-slate-700 dark:text-slate-300">
        <motion.span
    key={currentCommand}
    initial={animationsEnabled ? { opacity: 0.35, y: 6 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.2, ease: MOTION_EASE.snappy }}
    className="flex items-center gap-1 truncate"
  >
          <span className="text-[#8B5CF6] dark:text-[#06B6D4] shrink-0">developer@onkar:~$</span>
          <span className="truncate">{currentCommand}</span>
          <span
    aria-hidden="true"
    className={`inline-block w-1.5 h-3 bg-[#8B5CF6] dark:bg-[#06B6D4] shrink-0 ${animationsEnabled ? "animate-caret-blink" : ""}`}
  />
        </motion.span>
      </div>
      <span className="hidden sm:inline font-mono text-[10px] text-slate-500 dark:text-[#94A3B8] group-hover:text-[#06B6D4] transition-colors shrink-0">
        Open
      </span>
    </button>;
}
function AnimatedPortraitFrame({
  avatarUrl,
  fullName,
  avatarFailed,
  onError,
  animationsEnabled,
  showOrbit
}) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 220, damping: 22 });
  const py = useSpring(my, { stiffness: 220, damping: 22 });
  return <motion.div
    initial={animationsEnabled ? { opacity: 0, scale: 0.92 } : false}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.5, delay: 0.12, ease: MOTION_EASE.cinematic }}
    onMouseMove={(e) => {
      if (!animationsEnabled) return;
      const rect = e.currentTarget.getBoundingClientRect();
      mx.set(((e.clientX - rect.left) / rect.width - 0.5) * 8);
      my.set(((e.clientY - rect.top) / rect.height - 0.5) * 8);
    }}
    onMouseLeave={() => {
      mx.set(0);
      my.set(0);
    }}
    className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 shrink-0 group/portrait"
  >
      {/* Subtle ambient radial halo */}
      <div
    aria-hidden="true"
    className="pointer-events-none absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.34)_0%,rgba(6,182,212,0.16)_52%,transparent_72%)]"
  />
      {/* Subtle revolving technology orbit ring on desktop (never distorts portrait) */}
      {showOrbit && <div
    aria-hidden="true"
    className="hidden sm:block pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-[#8B5CF6]/35 dark:border-[#06B6D4]/30 animate-orbit-ring"
  >
          <span className="absolute -top-2 left-1/2 -translate-x-1/2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#0D1425] border border-[#06B6D4]/70 text-[7px] font-mono font-bold text-[#22D3EE] shadow-sm animate-orbit-counter">
            Py
          </span>
          <span className="absolute -bottom-1.5 left-3 inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#0D1425] border border-[#8B5CF6]/70 text-[7px] font-mono font-bold text-[#C4B5FD] shadow-sm animate-orbit-counter">
            JS
          </span>
          <span className="absolute -bottom-1.5 right-3 inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#0D1425] border border-[#3B82F6]/70 text-[7px] font-mono font-bold text-[#93C5FD] shadow-sm animate-orbit-counter">
            DB
          </span>
        </div>}
      {/* Conic luminous orbital ring */}
      {animationsEnabled && <div
    aria-hidden="true"
    className="pointer-events-none absolute -inset-1 rounded-full overflow-hidden opacity-85 group-hover/portrait:opacity-100 transition-opacity duration-300"
    style={{
      padding: "1.5px",
      WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
      WebkitMaskComposite: "xor",
      maskComposite: "exclude"
    }}
  >
          <div className="absolute -inset-[120%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(139,92,246,0.9)_70deg,rgba(6,182,212,0.95)_130deg,transparent_210deg,transparent_360deg)] animate-border-beam" />
        </div>}
      <motion.div
    style={animationsEnabled ? { x: px, y: py } : void 0}
    whileHover={animationsEnabled ? { scale: 1.04 } : void 0}
    transition={{ type: "spring", stiffness: 280, damping: 20 }}
    className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-white/85 dark:border-white/20 shadow-xl shadow-[#8B5CF6]/25 bg-slate-900"
  >
        {avatarUrl && !avatarFailed ? <img
    src={avatarUrl}
    alt={fullName}
    referrerPolicy="no-referrer"
    onError={onError}
    className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover/portrait:scale-105"
  /> : <div className="w-full h-full bg-gradient-to-br from-[#8B5CF6]/30 via-[#111B30] to-[#06B6D4]/30 flex items-center justify-center font-display text-2xl font-bold text-white">
            OB
          </div>}
      </motion.div>
    </motion.div>;
}
function HeroSection({
  profile,
  projects,
  skills,
  education = [],
  onDownloadResume
}) {
  const { themeMode, cycleThemeMode } = useTheme();
  const {
    animationsEnabled,
    threeDEnabled,
    capabilities,
    soundEnabled,
    updatePreferences
  } = useMotion();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [localTime, setLocalTime] = useState(() => formatPuneLocalTime());
  useEffect(() => {
    const updateClock = () => setLocalTime(formatPuneLocalTime());
    const id = window.setInterval(updateClock, 30000);
    const onOpenTerminal = () => setTerminalOpen(true);
    window.addEventListener("open-developer-terminal", onOpenTerminal);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("open-developer-terminal", onOpenTerminal);
    };
  }, []);
  const heroSectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end start"]
  });
  const bgLayerParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const textParallaxY = useTransform(scrollYProgress, [0, 1], [0, 24]);
  const cardParallaxY = useTransform(scrollYProgress, [0, 1], [0, -22]);
  const allowHeroParallax = animationsEnabled && capabilities.allowParallax;
  const mergedRoles = useMemo(() => {
    const combined = [...CORE_ANIMATED_ROLES, ...profile.animatedRoles || []];
    const seen = /* @__PURE__ */ new Set();
    return combined.filter((role) => {
      const key = role.trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [profile.animatedRoles]);
  const typedRole = useTypingRotator(mergedRoles, animationsEnabled);
  const liveProjectsCount = projects.filter((p) => Boolean(p.liveUrl)).length;
  const fullNameWords = useMemo(
    () => profile.fullName.split(" ").filter(Boolean),
    [profile.fullName]
  );
  return <section
    ref={heroSectionRef}
    className="relative overflow-hidden border-b border-slate-200/80 dark:border-white/10"
  >
      <SpotlightEffect radiusPx={540} className="relative">
      {/* Layer 0: V6 3-Layer Cinematic Wave Backdrop + Organic Morphing Shape + Desktop Floating Accents */}
      <motion.div
    style={allowHeroParallax ? { y: bgLayerParallaxY } : void 0}
    className="pointer-events-none absolute inset-0 z-0"
  >
        <CinematicWaveBackdrop className="z-0" />
      </motion.div>
      <MorphingShape
    variant="dual"
    size={420}
    className="hidden md:block absolute -top-24 -right-24 z-0 opacity-45"
  />
      <FloatingElements className="z-0" />

      {/* Clean Utility Toolbar */}
      <motion.div
    initial={animationsEnabled ? { opacity: 0, y: -8 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.34, ease: MOTION_EASE.cinematic }}
    className="relative z-30 max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-3"
  >
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-[#94A3B8]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <MapPin className="w-3.5 h-3.5 text-[#06B6D4] shrink-0" aria-hidden="true" />
            <span>{profile.location}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-500 dark:text-slate-400">
              <Clock className="w-3 h-3 text-[#8B5CF6]" aria-hidden="true" />
              <span>{localTime}</span>
            </span>
            {profile.showAvailability && profile.availabilityText && <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-emerald-700 dark:text-emerald-400">
                  {profile.availabilityText}
                </span>
              </>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.94 } : void 0}
    onClick={cycleThemeMode}
    aria-label={`Theme mode: ${themeMode}. Click to switch between dark, light, and system themes`}
    title="Cycle theme: Dark → Light → System"
    className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#101625]/95 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] transition-colors whitespace-nowrap shrink-0"
  >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
    key={themeMode}
    initial={animationsEnabled ? { opacity: 0, rotate: -45, scale: 0.7 } : false}
    animate={{ opacity: 1, rotate: 0, scale: 1 }}
    exit={animationsEnabled ? { opacity: 0, rotate: 45, scale: 0.7 } : void 0}
    transition={{ duration: 0.16 }}
    className="inline-flex"
  >
                  {themeMode === "system" ? <Monitor className="w-3.5 h-3.5 text-[#22D3EE]" /> : themeMode === "dark" ? <Moon className="w-3.5 h-3.5 text-[#A78BFA]" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
                </motion.span>
              </AnimatePresence>
              <span className="hidden sm:inline capitalize">
                {themeMode === "system" ? "System" : `${themeMode} mode`}
              </span>
            </motion.button>

            <MotionSettings />

            <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.94 } : void 0}
    onClick={() => {
      const next = !soundEnabled;
      updatePreferences({ reducedMotion: false, enableSound: next });
      if (next) playUiSound("success", true);
    }}
    aria-pressed={soundEnabled}
    aria-label={soundEnabled ? "Mute interactive sound effects" : "Enable interactive sound effects"}
    title={soundEnabled ? "Sound effects: On" : "Sound effects: Off"}
    data-testid="hero-sound-toggle"
    className={`cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-colors whitespace-nowrap shrink-0 ${soundEnabled ? "border-[#22D3EE]/70 bg-[#22D3EE]/10 text-[#0E7490] dark:text-[#67E8F9]" : "border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#101625]/95 text-slate-700 dark:text-slate-200 hover:border-[#22D3EE]"}`}
  >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#06B6D4] dark:text-[#22D3EE]" aria-hidden="true" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />}
              <span className="hidden lg:inline">{soundEnabled ? "Sound On" : "Sound"}</span>
            </motion.button>

            <PWAInstallButton compact />

            <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.94 } : void 0}
    onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
    aria-label="Open Command Palette and Keyboard Shortcuts"
    title="Command palette & keyboard shortcuts (Ctrl+K or ?)"
    className="hidden md:inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#111B30]/95 text-slate-700 dark:text-slate-200 hover:border-[#06B6D4] transition-colors whitespace-nowrap shrink-0 font-mono text-[11px]"
  >
              <Command className="w-3 h-3 text-[#8B5CF6] dark:text-[#06B6D4]" aria-hidden="true" />
              <span>K</span>
            </motion.button>

            <Link
    to="/admin/login"
    title="Open Admin Dashboard Login"
    className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#111B30]/95 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] transition-colors whitespace-nowrap shrink-0"
  >
              <ShieldCheck className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Main Unified Futuristic Hero Grid */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-4 lg:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <motion.div
    style={allowHeroParallax ? { y: textParallaxY } : void 0}
    className="lg:col-span-7 flex flex-col justify-between space-y-6"
  >
            <div className="space-y-4">
              <TextReveal
    as="p"
    mode="scramble"
    immediate
    text={profile.professionalTitle}
    className="text-sm font-medium text-[#7C3AED] dark:text-[#06B6D4] tracking-wide"
  />

              <TextReveal
    as="h1"
    mode="words"
    immediate
    text={`Hi, I'm ${profile.fullName}`}
    highlightWords={fullNameWords}
    delay={0.05}
    className="font-display text-[2rem] sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.08] text-slate-950 dark:text-[#F8FAFC] text-balance"
  />

              <motion.div
    initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: 0.16, ease: MOTION_EASE.cinematic }}
    className="h-8 flex items-center text-lg sm:text-xl font-medium text-slate-800 dark:text-slate-200"
  >
                <span className="font-mono text-base sm:text-lg text-[#7C3AED] dark:text-[#A78BFA]">
                  {typedRole || mergedRoles[0]}
                </span>
                <span
    aria-hidden="true"
    className="inline-block w-[2px] h-5 bg-[#8B5CF6] ml-1 animate-caret-blink"
  />
              </motion.div>

              <motion.p
    initial={animationsEnabled ? { opacity: 0, y: 10 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.44, delay: 0.2, ease: MOTION_EASE.cinematic }}
    className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100 max-w-2xl leading-relaxed"
  >
                {profile.tagline}
              </motion.p>

              <motion.p
    initial={animationsEnabled ? { opacity: 0, y: 10, filter: "blur(6px)" } : false}
    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
    transition={{ duration: 0.48, delay: 0.24, ease: MOTION_EASE.cinematic }}
    className="text-sm sm:text-base text-slate-600 dark:text-[#A1A9BB] max-w-2xl leading-relaxed"
  >
                {profile.heroDescription}
              </motion.p>

              <motion.div
    initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.44, delay: 0.28, ease: MOTION_EASE.cinematic }}
    className="flex flex-wrap items-center gap-x-4 gap-y-2.5 pt-2"
  >
                {CORE_STACK_MARKS.map((item, idx) => {
    const Icon = item.icon;
    return <div
      key={item.label}
      className={animationsEnabled ? "animate-float-gentle" : void 0}
      style={animationsEnabled ? { animationDelay: `${idx * 0.45}s` } : void 0}
    >
                      <motion.a
      href="#skills"
      onClick={(e) => {
        e.preventDefault();
        smoothScrollTo("#skills", -72);
      }}
      whileHover={animationsEnabled ? { y: -2, scale: 1.04 } : void 0}
      whileTap={animationsEnabled ? { scale: 0.96 } : void 0}
      transition={{ duration: 0.18, ease: MOTION_EASE.snappy }}
      className="inline-flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-300 hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
    >
                        <Icon className={`w-4 h-4 ${item.tone}`} aria-hidden="true" />
                        <span>{item.label}</span>
                      </motion.a>
                    </div>;
  })}
              </motion.div>
            </div>

            <motion.div
    initial={animationsEnabled ? { opacity: 0, y: 12 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.44, delay: 0.32, ease: MOTION_EASE.cinematic }}
    className="flex flex-wrap items-center gap-3 pt-2"
  >
              <MagneticButton>
                <motion.a
    whileHover={animationsEnabled ? { y: -1.5, scale: 1.015 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.97 } : void 0}
    href="#projects"
    onClick={(e) => {
      e.preventDefault();
      smoothScrollTo("#projects", -72);
    }}
    className="group relative overflow-hidden inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] shadow-md shadow-[#8B5CF6]/25 hover:shadow-xl hover:shadow-[#8B5CF6]/40 transition-all duration-200 whitespace-nowrap shrink-0"
  >
                  <span
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent ${animationsEnabled ? "animate-cta-sheen" : "-translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"}`}
  />
                  <span className="relative z-10">View Projects</span>
                  <ArrowRight className="relative z-10 w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </motion.a>
              </MagneticButton>

              <MagneticButton strength={0.12}>
                <motion.button
    type="button"
    whileHover={animationsEnabled ? { y: -1 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.97 } : void 0}
    onClick={onDownloadResume}
    className="cursor-pointer inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-white/15 bg-white/92 dark:bg-[#101625]/92 text-slate-900 dark:text-white text-sm font-medium hover:border-[#8B5CF6] transition-all duration-200 whitespace-nowrap shrink-0"
  >
                  <Download className="w-4 h-4" />
                  <span>Download Resume</span>
                </motion.button>
              </MagneticButton>

              <a
    href="#contact"
    onClick={(e) => {
      e.preventDefault();
      smoothScrollTo("#contact", -72);
    }}
    className="link-underline-slide inline-flex items-center gap-2 px-3 py-2 text-slate-700 dark:text-slate-200 text-sm font-medium hover:text-[#8B5CF6] dark:hover:text-[#22D3EE] transition-colors whitespace-nowrap shrink-0"
  >
                <span>Contact Me</span>
              </a>
            </motion.div>
          </motion.div>

          {
    /* Right Profile Card + Lazy 3D Geometric Orb */
  }
          <motion.div
    style={allowHeroParallax ? { y: cardParallaxY } : void 0}
    initial={animationsEnabled ? { opacity: 0, y: 20, scale: 0.97 } : false}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.56, delay: 0.14, ease: MOTION_EASE.cinematic }}
    className="lg:col-span-5 flex"
  >
            <TiltCard
    accentBorder
    className="relative overflow-hidden w-full rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/94 dark:bg-[#111B30]/92 backdrop-blur-xl p-6 sm:p-7 shadow-xl shadow-slate-900/5 dark:shadow-black/40 hover:border-[#8B5CF6]/65 transition-colors"
  >
              <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 bg-architectural-grid opacity-35 dark:opacity-50"
  />
              <div className="relative z-10 flex flex-col justify-between gap-6 h-full">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-5 min-w-0">
                    <AnimatedPortraitFrame
    avatarUrl={profile.avatarUrl}
    fullName={profile.fullName}
    avatarFailed={avatarFailed}
    onError={() => setAvatarFailed(true)}
    animationsEnabled={animationsEnabled}
    showOrbit={animationsEnabled && capabilities.tier === "desktop"}
  />
                    <div className="min-w-0">
                      <h2 className="font-display text-base sm:text-[17px] font-semibold leading-snug text-slate-950 dark:text-[#F8FAFC]">
                        {profile.fullName}
                      </h2>
                      <p className="text-xs font-medium text-[#7C3AED] dark:text-[#06B6D4] mt-0.5">
                        Full-Stack Developer
                      </p>
                      <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-0.5">
                        Python · Django · MERN
                      </p>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                        @{profile.githubUsername}
                      </p>
                    </div>
                  </div>

                  {/* Lazy-loaded Three.js developer geometric orb on desktop with static SVG fallback */}
                  <div className="hidden sm:block w-16 h-16 shrink-0">
                    {threeDEnabled ? <Suspense fallback={<StaticDeveloperOrbFallback className="w-16 h-16" />}>
                        <LazyHeroDeveloperOrb className="w-16 h-16" />
                      </Suspense> : <StaticDeveloperOrbFallback className="w-16 h-16" />}
                  </div>
                </div>

                <div className="space-y-3 border-t border-b border-slate-200 dark:border-white/10 py-4 text-xs sm:text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-500 dark:text-[#94A3B8] shrink-0">Primary Stack</span>
                    <span className="font-medium text-slate-900 dark:text-[#F8FAFC] text-right">
                      Python, Django, DRF, FastAPI
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-500 dark:text-[#94A3B8] shrink-0">Full-Stack JS</span>
                    <span className="font-medium text-slate-900 dark:text-[#F8FAFC] text-right">
                      MongoDB, Express, React, Node.js
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-500 dark:text-[#94A3B8] shrink-0">Education</span>
                    <span className="font-medium text-slate-900 dark:text-[#F8FAFC] text-right">
                      MCA First Year · BBA (CA) · CGPA 8.05
                    </span>
                  </div>
                </div>

                <LiveTerminalCommandBar
    animationsEnabled={animationsEnabled}
    onOpenTerminal={() => setTerminalOpen(true)}
  />

                <div className="grid grid-cols-2 gap-2.5 text-sm">
                  <motion.a
    whileHover={animationsEnabled ? { y: -2 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.97 } : void 0}
    href={profile.githubUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100 hover:border-[#8B5CF6] transition-colors"
  >
                    <Github className="w-4 h-4" />
                    <span>GitHub</span>
                  </motion.a>
                  <motion.a
    whileHover={animationsEnabled ? { y: -2 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.97 } : void 0}
    href={profile.linkedinUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100 hover:border-[#06B6D4] transition-colors"
  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </motion.a>
                  <motion.a
    whileHover={animationsEnabled ? { y: -2 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.97 } : void 0}
    href={`mailto:${profile.email}`}
    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100 hover:border-[#8B5CF6] transition-colors"
  >
                    <Mail className="w-4 h-4" />
                    <span>Email</span>
                  </motion.a>
                  <motion.a
    whileHover={animationsEnabled ? { y: -2 } : void 0}
    whileTap={animationsEnabled ? { scale: 0.97 } : void 0}
    href={`tel:${profile.phone.replace(/\s+/g, "")}`}
    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100 hover:border-[#06B6D4] transition-colors"
  >
                    <Phone className="w-4 h-4" />
                    <span>Call</span>
                  </motion.a>
                </div>
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </div>

      {
    /* Verified Metrics Strip + Scroll Cue */
  }
      <div className="border-t border-slate-200 dark:border-white/10 mt-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 pb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
    { value: projects.length, decimals: 0, label: "Documented Projects" },
    { value: liveProjectsCount, decimals: 0, label: "Live Deployed Apps" },
    { value: skills.length, decimals: 0, label: "Core Technologies & Tools" },
    { value: 8.05, decimals: 2, label: "BBA (CA) CGPA \xB7 Grade A" }
  ].map((metric, idx) => <motion.div
    key={metric.label}
    initial={animationsEnabled ? { opacity: 0, y: 14 } : false}
    animate={{ opacity: 1, y: 0 }}
    whileHover={animationsEnabled ? { y: -3 } : void 0}
    transition={{
      duration: 0.36,
      delay: 0.22 + idx * 0.06,
      ease: MOTION_EASE.cinematic
    }}
    className="group relative pt-3 border-t border-slate-200/75 dark:border-white/10 hover:border-[#8B5CF6]/60 dark:hover:border-[#22D3EE]/60 transition-colors"
  >
                <motion.span
    aria-hidden="true"
    initial={animationsEnabled ? { scaleX: 0 } : false}
    animate={{ scaleX: 1 }}
    transition={{ duration: 0.65, delay: 0.34 + idx * 0.08, ease: MOTION_EASE.cinematic }}
    className="pointer-events-none absolute -top-px left-0 h-[2px] w-10 group-hover:w-16 origin-left bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] transition-[width] duration-300"
  />
                <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tabular-nums group-hover:text-[#7C3AED] dark:group-hover:text-[#22D3EE] transition-colors">
                  <AnimatedCounter value={metric.value} decimals={metric.decimals} />
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A1A9BB] mt-1">
                  {metric.label}
                </p>
              </motion.div>)}
          </div>

          <div className="mt-6 flex justify-center">
            <a
    href="#about"
    onClick={(e) => {
      e.preventDefault();
      smoothScrollTo("#about", -72);
    }}
    aria-label="Scroll down to About section"
    className="group inline-flex flex-col items-center gap-2 text-xs text-slate-500 dark:text-slate-400 hover:text-[#8B5CF6] dark:hover:text-[#22D3EE] transition-colors"
  >
              <span className="font-mono tracking-wide">Scroll to explore</span>
              <span
    aria-hidden="true"
    className="w-5 h-8 rounded-full border border-slate-300 dark:border-white/20 flex items-start justify-center p-1 group-hover:border-[#8B5CF6] dark:group-hover:border-[#22D3EE] transition-colors"
  >
                <span
    className={`w-1 h-2 rounded-full bg-[#8B5CF6] dark:bg-[#22D3EE] ${animationsEnabled ? "animate-scroll-wheel" : ""}`}
  />
              </span>
            </a>
          </div>
        </div>
      </div>
      </SpotlightEffect>
      <DeveloperTerminalModal
    open={terminalOpen}
    onClose={() => setTerminalOpen(false)}
    profile={profile}
    projects={projects}
    skills={skills}
    education={education}
  />
    </section>;
}
export {
  HeroSection
};
