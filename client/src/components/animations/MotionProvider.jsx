import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import { usePortfolio } from "../../context/PortfolioContext";
import {
  computeMotionCapabilities,
  computeMotionIntensityMetrics,
  getNextBackgroundPreset,
  normalizeBackgroundPreset,
  normalizeCursorStyle,
  normalizeMotionIntensity
} from "./motionConfig";
import { playUiSound } from "./soundEngine";
const STORAGE_KEY = "onkar_portfolio_motion_v8";
const PREVIOUS_STORAGE_KEY = "onkar_portfolio_motion_v7";
const DEFAULT_MOTION_PREFS = {
  reducedMotion: false,
  motionIntensity: "medium",
  enableParticles: true,
  enable3D: true,
  enableSmoothScroll: true,
  enableCursor: true,
  enableSound: false,
  autoCycleWorlds: true,
  cursorStyle: "orbital",
  backgroundPreset: "nexus",
  enableAmbient: true
};
function readStoredMotionPrefs() {
  if (typeof window === "undefined") return DEFAULT_MOTION_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(PREVIOUS_STORAGE_KEY);
    if (!raw) return DEFAULT_MOTION_PREFS;
    const parsed = JSON.parse(raw);
    const particlesPref = typeof parsed.enableParticles === "boolean" ? parsed.enableParticles : typeof parsed.enableAmbient === "boolean" ? parsed.enableAmbient : DEFAULT_MOTION_PREFS.enableParticles;
    return {
      reducedMotion: typeof parsed.reducedMotion === "boolean" ? parsed.reducedMotion : DEFAULT_MOTION_PREFS.reducedMotion,
      motionIntensity: normalizeMotionIntensity(parsed.motionIntensity),
      enableParticles: particlesPref,
      enableAmbient: particlesPref,
      enable3D: typeof parsed.enable3D === "boolean" ? parsed.enable3D : DEFAULT_MOTION_PREFS.enable3D,
      enableSmoothScroll: typeof parsed.enableSmoothScroll === "boolean" ? parsed.enableSmoothScroll : DEFAULT_MOTION_PREFS.enableSmoothScroll,
      enableCursor: typeof parsed.enableCursor === "boolean" ? parsed.enableCursor : DEFAULT_MOTION_PREFS.enableCursor,
      enableSound: typeof parsed.enableSound === "boolean" ? parsed.enableSound : DEFAULT_MOTION_PREFS.enableSound,
      autoCycleWorlds: typeof parsed.autoCycleWorlds === "boolean" ? parsed.autoCycleWorlds : DEFAULT_MOTION_PREFS.autoCycleWorlds,
      cursorStyle: normalizeCursorStyle(parsed.cursorStyle),
      backgroundPreset: normalizeBackgroundPreset(parsed.backgroundPreset)
    };
  } catch {
    return DEFAULT_MOTION_PREFS;
  }
}
const MotionContext = createContext(null);
function MotionProvider({ children }) {
  const systemReducedMotion = Boolean(useReducedMotion());
  const { data } = usePortfolio();
  const [preferences, setPreferences] = useState(readStoredMotionPrefs);
  const [viewportWidth, setViewportWidth] = useState(
    () => typeof window !== "undefined" ? window.innerWidth : 1440
  );
  const [isTouchPointer, setIsTouchPointer] = useState(
    () => typeof window !== "undefined" ? window.matchMedia?.("(pointer: coarse)").matches ?? false : false
  );
  useEffect(() => {
    const onResize = () => {
      setViewportWidth(window.innerWidth);
      setIsTouchPointer(window.matchMedia?.("(pointer: coarse)").matches ?? false);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const persistPrefs = (next) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
    }
  };
  const updatePreferences = useCallback((patch) => {
    setPreferences((prev) => {
      const nextParticles = patch.enableParticles !== void 0 ? patch.enableParticles : patch.enableAmbient !== void 0 ? patch.enableAmbient : prev.enableParticles;
      const next = {
        ...prev,
        ...patch,
        enableParticles: nextParticles,
        enableAmbient: nextParticles,
        cursorStyle: patch.cursorStyle !== void 0 ? normalizeCursorStyle(patch.cursorStyle) : prev.cursorStyle,
        backgroundPreset: patch.backgroundPreset !== void 0 ? normalizeBackgroundPreset(patch.backgroundPreset) : prev.backgroundPreset,
        motionIntensity: patch.motionIntensity !== void 0 ? normalizeMotionIntensity(patch.motionIntensity) : prev.motionIntensity
      };
      persistPrefs(next);
      return next;
    });
  }, []);
  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_MOTION_PREFS);
    persistPrefs(DEFAULT_MOTION_PREFS);
  }, []);
  const activateAllAnimations = useCallback(() => {
    updatePreferences({
      reducedMotion: false,
      motionIntensity: "high",
      enableParticles: true,
      enable3D: true,
      enableSmoothScroll: true,
      enableCursor: true,
      autoCycleWorlds: true,
      backgroundPreset: "nexus"
    });
  }, [updatePreferences]);
  const siteAnimationsEnabled = data?.settings.enableAnimations ?? true;
  const reducedMotion = systemReducedMotion || preferences.reducedMotion;
  const capabilities = useMemo(
    () => computeMotionCapabilities({
      viewportWidth,
      isTouchPointer,
      prefersReducedMotion: systemReducedMotion,
      userReducedMotion: preferences.reducedMotion,
      siteAnimationsEnabled,
      hardwareConcurrency: typeof navigator !== "undefined" ? navigator.hardwareConcurrency : void 0
    }),
    [
      viewportWidth,
      isTouchPointer,
      systemReducedMotion,
      preferences.reducedMotion,
      siteAnimationsEnabled
    ]
  );
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion ? "true" : "false";
    document.documentElement.dataset.motionIntensity = preferences.motionIntensity;
  }, [reducedMotion, preferences.motionIntensity]);
  const particlesEnabled = capabilities.animationsActive && preferences.enableParticles;
  const soundEnabled = preferences.enableSound && !reducedMotion;
  const playSound = useCallback(
    (cue) => {
      playUiSound(cue, soundEnabled);
    },
    [soundEnabled]
  );
  useEffect(() => {
    if (!particlesEnabled || !preferences.autoCycleWorlds) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setPreferences((prev) => {
        if (!prev.autoCycleWorlds || !prev.enableParticles || prev.reducedMotion) return prev;
        const nextPreset = getNextBackgroundPreset(prev.backgroundPreset);
        return { ...prev, backgroundPreset: nextPreset };
      });
    }, 16e3);
    return () => window.clearInterval(timer);
  }, [particlesEnabled, preferences.autoCycleWorlds]);
  const intensityMetrics = useMemo(
    () => computeMotionIntensityMetrics(preferences.motionIntensity),
    [preferences.motionIntensity]
  );
  const value = useMemo(
    () => ({
      capabilities,
      preferences,
      systemReducedMotion,
      reducedMotion,
      siteAnimationsEnabled,
      animationsEnabled: capabilities.animationsActive,
      cursorEnabled: capabilities.allowCustomCursor && preferences.enableCursor,
      cursorStyle: preferences.cursorStyle,
      backgroundPreset: preferences.backgroundPreset,
      autoCycleWorlds: preferences.autoCycleWorlds,
      motionIntensity: preferences.motionIntensity,
      intensityMetrics,
      threeDEnabled: capabilities.allow3DHero && preferences.enable3D,
      particlesEnabled,
      ambientEnabled: particlesEnabled,
      smoothScrollEnabled: capabilities.allowSmoothScroll && preferences.enableSmoothScroll,
      soundEnabled,
      playSound,
      updatePreferences,
      resetPreferences,
      activateAllAnimations
    }),
    [
      capabilities,
      intensityMetrics,
      particlesEnabled,
      playSound,
      preferences,
      reducedMotion,
      resetPreferences,
      siteAnimationsEnabled,
      soundEnabled,
      systemReducedMotion,
      updatePreferences,
      activateAllAnimations
    ]
  );
  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}
function useMotion() {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    throw new Error("useMotion must be used inside MotionProvider");
  }
  return ctx;
}
export {
  DEFAULT_MOTION_PREFS,
  MotionProvider,
  useMotion
};
