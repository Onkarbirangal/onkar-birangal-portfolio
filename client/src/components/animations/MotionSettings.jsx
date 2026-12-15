import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Accessibility,
  Box,
  Gauge,
  MousePointer2,
  RotateCcw,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap
} from "lucide-react";
import { useMotion } from "./MotionProvider";
import { playUiSound } from "./soundEngine";
import {
  BACKGROUND_PRESETS,
  CURSOR_STYLES,
  MOTION_EASE,
  MOTION_INTENSITY_OPTIONS
} from "./motionConfig";
function MotionSettings() {
  const {
    capabilities,
    preferences,
    systemReducedMotion,
    reducedMotion,
    animationsEnabled,
    cursorStyle,
    backgroundPreset,
    autoCycleWorlds,
    motionIntensity,
    soundEnabled,
    playSound,
    updatePreferences,
    resetPreferences,
    activateAllAnimations
  } = useMotion();
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);
  const activeWorld = BACKGROUND_PRESETS.find((p) => p.id === backgroundPreset) || BACKGROUND_PRESETS[0];
  const toggleRow = (id, label, description, checked, onChange, icon, disabled = false) => <button
    key={id}
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    data-testid={`motion-toggle-${id}`}
    onClick={() => onChange(!checked)}
    className={`cursor-pointer w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border text-left transition-all ${checked ? "border-[#8B5CF6]/55 bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/16" : "border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] hover:border-[#8B5CF6]/40"} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
  >
      <span className="flex items-start gap-2.5 min-w-0">
        <span className="mt-0.5 text-[#7C3AED] dark:text-[#22D3EE] shrink-0">{icon}</span>
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-slate-900 dark:text-white leading-tight">
            {label}
          </span>
          <span className="block text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
            {description}
          </span>
        </span>
      </span>
      <span
    aria-hidden="true"
    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${checked ? "bg-[#8B5CF6]" : "bg-slate-300 dark:bg-white/20"}`}
  >
        <span
    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-[18px]" : "translate-x-[3px]"}`}
  />
      </span>
    </button>;
  return <div ref={panelRef} className="relative">
      <motion.button
    type="button"
    whileTap={animationsEnabled ? { scale: 0.94 } : void 0}
    onClick={() => setOpen((prev) => !prev)}
    aria-expanded={open}
    aria-haspopup="dialog"
    aria-label="Open Motion Control Center"
    data-testid="motion-studio-trigger"
    className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/12 bg-white/95 dark:bg-[#101625]/95 text-slate-700 dark:text-slate-200 hover:border-[#22D3EE] transition-colors whitespace-nowrap shrink-0"
  >
        <SlidersHorizontal className="w-3.5 h-3.5 text-[#8B5CF6] dark:text-[#22D3EE]" aria-hidden="true" />
        <span className="hidden sm:inline">
          {reducedMotion ? "Motion: Reduced" : `Motion: ${motionIntensity.charAt(0).toUpperCase() + motionIntensity.slice(1)}`}
        </span>
        <span className="sm:hidden">Motion</span>
      </motion.button>

      <AnimatePresence>
        {open && <motion.div
    role="dialog"
    aria-label="Motion Control Center"
    data-testid="motion-studio-panel"
    initial={animationsEnabled ? { opacity: 0, y: 8, scale: 0.96 } : false}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={animationsEnabled ? { opacity: 0, y: 6, scale: 0.97 } : void 0}
    transition={{ duration: 0.2, ease: MOTION_EASE.cinematic }}
    className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-16 sm:top-full sm:mt-2 z-[70] sm:w-[372px] max-h-[82vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-white/15 bg-white/98 dark:bg-[#0D1322]/98 backdrop-blur-xl shadow-2xl shadow-black/40 p-4 space-y-4 text-left"
  >
            {
    /* Header */
  }
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-[#8B5CF6] dark:text-[#22D3EE] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-slate-950 dark:text-white leading-tight truncate">
                    Motion Control Center
                  </p>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {capabilities.tier} · {reducedMotion ? "reduced" : motionIntensity}
                    {soundEnabled ? " \xB7 sound on" : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
    type="button"
    onClick={resetPreferences}
    aria-label="Reset motion settings to defaults"
    title="Reset defaults"
    className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
  >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
    type="button"
    onClick={() => setOpen(false)}
    aria-label="Close Motion Control Center"
    className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
  >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {
    /* 1. Animation Intensity: Low / Medium / High */
  }
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <Gauge className="w-3.5 h-3.5 text-[#8B5CF6] dark:text-[#22D3EE]" aria-hidden="true" />
                  <span>Animation Intensity</span>
                </span>
                <button
    type="button"
    data-testid="activate-all-fx-btn"
    onClick={activateAllAnimations}
    className="cursor-pointer inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white text-[10.5px] font-semibold shadow-sm hover:opacity-95 transition-opacity"
  >
                  <Zap className="w-3 h-3" aria-hidden="true" />
                  <span>Max FX</span>
                </button>
              </div>
              <div
    role="radiogroup"
    aria-label="Animation intensity"
    className="grid grid-cols-3 gap-1.5"
  >
                {MOTION_INTENSITY_OPTIONS.map((opt) => {
    const active = motionIntensity === opt.id && !reducedMotion;
    return <button
      key={opt.id}
      type="button"
      role="radio"
      aria-checked={active}
      data-testid={`intensity-${opt.id}`}
      onClick={() => updatePreferences({
        reducedMotion: false,
        motionIntensity: opt.id
      })}
      className={`cursor-pointer px-2.5 py-2 rounded-lg border text-center transition-all ${active ? "border-[#22D3EE] bg-[#22D3EE]/12 dark:bg-[#22D3EE]/16 text-slate-950 dark:text-white font-semibold shadow-xs" : "border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-[#8B5CF6]/60"}`}
    >
                      <span className="block text-[11.5px] leading-tight">{opt.label}</span>
                    </button>;
  })}
              </div>
            </div>

            {
    /* 2. All 5 Feature & Accessibility Toggles */
  }
            <div className="space-y-2">
              {toggleRow(
    "reduced-motion",
    "Reduced Motion",
    systemReducedMotion ? "OS prefers-reduced-motion is active" : "Disable non-essential animations & parallax",
    reducedMotion,
    (next) => updatePreferences({ reducedMotion: next }),
    <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
  )}
              {toggleRow(
    "particles",
    "Particle & Ambient Effects",
    `Interactive canvas world (${activeWorld.label})`,
    preferences.enableParticles && !reducedMotion,
    (next) => updatePreferences({ reducedMotion: false, enableParticles: next }),
    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
  )}
              {toggleRow(
    "3d",
    "3D WebGL Effects",
    capabilities.tier === "desktop" ? "Hero floating 3D geometry & developer orb" : "Auto-simplified on mobile/tablet for battery life",
    preferences.enable3D && !reducedMotion,
    (next) => updatePreferences({ reducedMotion: false, enable3D: next }),
    <Box className="w-3.5 h-3.5" aria-hidden="true" />
  )}
              {toggleRow(
    "smooth-scroll",
    "Smooth Scrolling",
    capabilities.tier === "desktop" ? "Lenis inertia scroll synced with GSAP ScrollTrigger" : "Native touch scrolling active on this viewport",
    preferences.enableSmoothScroll && !reducedMotion,
    (next) => updatePreferences({ reducedMotion: false, enableSmoothScroll: next }),
    <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />
  )}
              {toggleRow(
    "cursor",
    "Custom Desktop Cursor",
    capabilities.allowCustomCursor ? "Interactive pointer ring, trail & hover state" : "Auto-disabled on touch or narrow viewports",
    preferences.enableCursor && !reducedMotion,
    (next) => {
      updatePreferences({ reducedMotion: false, enableCursor: next });
      playSound("toggle");
    },
    <MousePointer2 className="w-3.5 h-3.5" aria-hidden="true" />
  )}
              {toggleRow(
    "sound",
    "Interactive Sound Effects",
    soundEnabled ? "Subtle procedural click & chime cues active" : "Optional muted-by-default Web Audio feedback",
    soundEnabled,
    (next) => {
      updatePreferences({ reducedMotion: false, enableSound: next });
      if (next) playUiSound("success", true);
    },
    soundEnabled ? <Volume2 className="w-3.5 h-3.5" aria-hidden="true" /> : <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
  )}
            </div>

            {
    /* 3. Live Background Worlds */
  }
            {!reducedMotion && preferences.enableParticles && <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Ambient Canvas World
                  </span>
                  <button
    type="button"
    onClick={() => updatePreferences({ autoCycleWorlds: !autoCycleWorlds })}
    className={`cursor-pointer px-2 py-0.5 rounded font-mono text-[10px] border transition-colors ${autoCycleWorlds ? "border-[#22D3EE]/60 bg-[#22D3EE]/12 text-[#0891B2] dark:text-[#22D3EE]" : "border-slate-200 dark:border-white/15 text-slate-500 dark:text-slate-400"}`}
  >
                    Auto-Cycle: {autoCycleWorlds ? "On" : "Off"}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {BACKGROUND_PRESETS.map((bg) => {
    const active = backgroundPreset === bg.id;
    return <button
      key={bg.id}
      type="button"
      data-testid={`bg-preset-${bg.id}`}
      onClick={() => updatePreferences({
        enableParticles: true,
        autoCycleWorlds: false,
        backgroundPreset: bg.id
      })}
      className={`cursor-pointer px-2.5 py-1.5 rounded-lg border text-left transition-all ${active ? "border-[#8B5CF6] bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-slate-950 dark:text-white font-semibold" : "border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-[#8B5CF6]/55"}`}
    >
                        <span className="block text-[11px] leading-tight truncate">{bg.label}</span>
                      </button>;
  })}
                </div>
              </div>}

            {
    /* 4. Desktop Cursor Styles */
  }
            {capabilities.allowCustomCursor && !reducedMotion && preferences.enableCursor && <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-white/10">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Cursor Style
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {CURSOR_STYLES.map((cs) => {
    const active = cursorStyle === cs.id;
    return <button
      key={cs.id}
      type="button"
      data-testid={`cursor-style-${cs.id}`}
      onClick={() => updatePreferences({ enableCursor: true, cursorStyle: cs.id })}
      className={`cursor-pointer px-2.5 py-1.5 rounded-lg border text-left transition-all ${active ? "border-[#22D3EE] bg-[#22D3EE]/12 dark:bg-[#22D3EE]/16 text-slate-950 dark:text-white font-semibold" : "border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-[#22D3EE]/55"}`}
    >
                        <span className="block text-[11px] leading-tight truncate">{cs.label}</span>
                      </button>;
  })}
                </div>
              </div>}
          </motion.div>}
      </AnimatePresence>
    </div>;
}
export {
  MotionSettings
};
