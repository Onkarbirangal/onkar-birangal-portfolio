const MOTION_TIMING_MS = {
  fast: { min: 150, default: 190, max: 250 },
  standard: { min: 300, default: 420, max: 500 },
  cinematic: { min: 600, default: 760, max: 1e3 }
};
const MOTION_TIMING_SEC = {
  fast: MOTION_TIMING_MS.fast.default / 1e3,
  standard: MOTION_TIMING_MS.standard.default / 1e3,
  cinematic: MOTION_TIMING_MS.cinematic.default / 1e3
};
const MOTION_CURVES = {
  cinematic: [0.22, 1, 0.36, 1],
  snappy: [0.16, 1, 0.3, 1],
  smooth: [0.4, 0, 0.2, 1],
  expoOut: [0.19, 1, 0.22, 1]
};
const MOTION_EASE = {
  cinematic: MOTION_CURVES.cinematic,
  snappy: MOTION_CURVES.snappy,
  smooth: MOTION_CURVES.smooth,
  expoOut: MOTION_CURVES.expoOut
};
const GSAP_EASE = {
  cinematic: "power3.out",
  snappy: "power2.out",
  expoOut: "expo.out",
  none: "none"
};
const MOTION_DURATION = {
  micro: 0.16,
  fast: MOTION_TIMING_SEC.fast,
  base: MOTION_TIMING_SEC.standard,
  cinematic: MOTION_TIMING_SEC.cinematic,
  slow: 0.9
};
const MOTION_SPRING = {
  snappy: { type: "spring", stiffness: 380, damping: 30, mass: 0.8 },
  gentle: { type: "spring", stiffness: 220, damping: 26, mass: 1 },
  magnetic: { type: "spring", stiffness: 260, damping: 18 }
};
const VIEWPORT_ONCE = {
  once: true,
  amount: 0.12
};
const MOTION_CONFIG = {
  version: "8.0.0",
  timingMs: MOTION_TIMING_MS,
  timingSec: MOTION_TIMING_SEC,
  curves: MOTION_CURVES,
  gsapEase: GSAP_EASE,
  performance: {
    targetFps: 60,
    maxDpr: 1.5,
    max3DDpr: 1.75,
    maxHero3DParticles: 48,
    mobileDisable3D: true,
    mobileDisableCursor: true,
    respectReducedMotion: true
  }
};
const fadeIn = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: MOTION_DURATION.base, ease: MOTION_EASE.cinematic }
  }
};
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.base, ease: MOTION_EASE.cinematic }
  }
};
const fadeDown = {
  hidden: { opacity: 0, y: -16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.base, ease: MOTION_EASE.cinematic }
  }
};
const scaleIn = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: MOTION_DURATION.fast + 0.1, ease: MOTION_EASE.cinematic }
  }
};
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.04
    }
  }
};
const staggerItem = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: MOTION_EASE.cinematic }
  }
};
const textReveal = {
  hidden: { opacity: 0, y: "105%" },
  visible: {
    opacity: 1,
    y: "0%",
    transition: { duration: 0.52, ease: MOTION_EASE.cinematic }
  }
};
const imageReveal = {
  hidden: { opacity: 0, scale: 1.06, clipPath: "inset(6% 0% 6% 0% round 16px)" },
  visible: {
    opacity: 1,
    scale: 1,
    clipPath: "inset(0% 0% 0% 0% round 16px)",
    transition: { duration: 0.65, ease: MOTION_EASE.cinematic }
  }
};
const pageTransition = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: MOTION_EASE.cinematic }
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.16, ease: MOTION_EASE.smooth }
  }
};
const modalTransition = {
  initial: { opacity: 0, y: 16, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.24, ease: MOTION_EASE.cinematic }
  },
  exit: {
    opacity: 0,
    y: 12,
    scale: 0.97,
    transition: { duration: 0.16, ease: MOTION_EASE.smooth }
  }
};
const MOTION_INTENSITY_OPTIONS = [
  { id: "low", label: "Low", description: "Subtle, lightweight transitions with minimal motion" },
  { id: "medium", label: "Medium", description: "Balanced spring physics & smooth ambient depth" },
  { id: "high", label: "High", description: "Snappy high-energy kinetic & interactive response" }
];
function normalizeMotionIntensity(value) {
  if (value === "low" || value === "calm") return "low";
  if (value === "medium" || value === "fluid") return "medium";
  if (value === "high" || value === "hyper") return "high";
  return "medium";
}
function computeMotionIntensityMetrics(intensity) {
  switch (intensity) {
    case "low":
      return {
        durationScale: 1.22,
        speedMultiplier: 0.62,
        tiltMultiplier: 0.55,
        particleDensityScale: 0.55
      };
    case "high":
      return {
        durationScale: 0.8,
        speedMultiplier: 1.4,
        tiltMultiplier: 1.3,
        particleDensityScale: 1.2
      };
    case "medium":
    default:
      return {
        durationScale: 1,
        speedMultiplier: 1,
        tiltMultiplier: 1,
        particleDensityScale: 1
      };
  }
}
function scaleMotionDuration(tier, intensity = "medium") {
  const scale = intensity === "low" ? 1.18 : intensity === "high" ? 0.82 : 1;
  const spec = MOTION_TIMING_MS[tier];
  const scaledMs = Math.max(spec.min, Math.min(spec.max, Math.round(spec.default * scale)));
  return Number((scaledMs / 1e3).toFixed(3));
}
function computeMotionCapabilities(input) {
  const tier = input.viewportWidth < 768 ? "mobile" : input.viewportWidth < 1100 ? "tablet" : "desktop";
  const isLowPowerCpu = typeof input.hardwareConcurrency === "number" && input.hardwareConcurrency > 0 ? input.hardwareConcurrency <= 2 : false;
  if (input.prefersReducedMotion || input.userReducedMotion || !input.siteAnimationsEnabled) {
    return {
      tier,
      mode: "reduced",
      animationsActive: false,
      allowCustomCursor: false,
      allow3DHero: false,
      allowParallax: false,
      allowSmoothScroll: false,
      particleCount: 0
    };
  }
  if (tier === "mobile" || isLowPowerCpu) {
    return {
      tier,
      mode: "balanced",
      animationsActive: true,
      allowCustomCursor: false,
      allow3DHero: false,
      allowParallax: false,
      allowSmoothScroll: false,
      particleCount: 14
    };
  }
  if (tier === "tablet" || input.isTouchPointer) {
    return {
      tier,
      mode: "balanced",
      animationsActive: true,
      allowCustomCursor: false,
      allow3DHero: false,
      allowParallax: true,
      allowSmoothScroll: false,
      particleCount: 24
    };
  }
  return {
    tier: "desktop",
    mode: "full",
    animationsActive: true,
    allowCustomCursor: true,
    allow3DHero: true,
    allowParallax: true,
    allowSmoothScroll: true,
    particleCount: 44
  };
}
function clampTiltAngles(normX, normY, maxDeg = 5) {
  const safeMax = Math.max(0, Math.min(12, maxDeg));
  const clampedX = Math.max(-0.5, Math.min(0.5, normX));
  const clampedY = Math.max(-0.5, Math.min(0.5, normY));
  return {
    rotateX: Number((-clampedY * 2 * safeMax).toFixed(2)),
    rotateY: Number((clampedX * 2 * safeMax).toFixed(2))
  };
}
function computeRevealInitial(direction = "up", distance = 22) {
  const safeDist = Math.max(0, Math.min(80, distance));
  switch (direction) {
    case "down":
      return { x: 0, y: -safeDist, scale: 1 };
    case "left":
      return { x: safeDist, y: 0, scale: 1 };
    case "right":
      return { x: -safeDist, y: 0, scale: 1 };
    case "scale":
      return { x: 0, y: Math.round(safeDist * 0.45), scale: 0.94 };
    case "up":
    default:
      return { x: 0, y: safeDist, scale: 1 };
  }
}
function computeProgressRingOffset(progress, radius) {
  const safeRadius = Math.max(1, radius);
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const circumference = Number((2 * Math.PI * safeRadius).toFixed(2));
  const dashOffset = Number((circumference * (1 - clamped)).toFixed(2));
  return { circumference, dashOffset };
}
function computeTimelineStrokeOffset(progress, pathLength) {
  const safeLen = Math.max(1, pathLength);
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  return Number((safeLen * (1 - clamped)).toFixed(2));
}
const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function scrambleTextAtProgress(target, progress, seed = 0) {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 1));
  if (clamped >= 1) return target;
  const settledCount = Math.floor(target.length * clamped);
  let out = "";
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (i < settledCount || ch === " " || ch === "." || ch === "&" || ch === "-") {
      out += ch;
    } else {
      const idx = Math.abs(seed * 7 + i * 13 + Math.floor(clamped * 29)) % SCRAMBLE_GLYPHS.length;
      out += SCRAMBLE_GLYPHS[idx];
    }
  }
  return out;
}
function computeActiveChapterIndex(sectionTops, activationOffset = 220) {
  if (sectionTops.length === 0) return 0;
  let activeIdx = 0;
  for (let i = 0; i < sectionTops.length; i++) {
    if (sectionTops[i] <= activationOffset) {
      activeIdx = i;
    }
  }
  return activeIdx;
}
const CURSOR_STYLES = [
  {
    id: "orbital",
    label: "Orbital Trail",
    description: "Kinetic spring ring with luminous comet ribbon & shockwave bursts"
  },
  {
    id: "constellation",
    label: "Starlight Sparks",
    description: "Interactive glowing starlight particles & filaments trailing cursor"
  },
  {
    id: "reticle",
    label: "Cyber Reticle",
    description: "Precision rotating 4-corner architectural lock-on reticle"
  },
  {
    id: "aura",
    label: "Liquid Prism",
    description: "Fluid velocity-morphing violet/cyan prism orb with soft wake"
  }
];
const BACKGROUND_PRESETS = [
  {
    id: "nexus",
    label: "Quantum Nexus",
    description: "Live neural constellation, flowing aurora ribbons & pointer shockwaves"
  },
  {
    id: "aurora",
    label: "Aurora Grid",
    description: "Architectural coordinate grid, live energy beams & intersection sparks"
  },
  {
    id: "starfield",
    label: "Starfield Warp",
    description: "Deep-space 3D parallax starfield with scroll-warp & shooting meteors"
  },
  {
    id: "constellation",
    label: "Neural Mesh",
    description: "Interactive geometric node mesh reacting to pointer movement & clicks"
  },
  {
    id: "waves",
    label: "Silk Waves",
    description: "Flowing multi-layer luminous aurora wave ribbons"
  },
  {
    id: "matrix",
    label: "Code Rain",
    description: "Live cascading developer syntax glyphs illuminated by your pointer"
  },
  {
    id: "plasma",
    label: "Solar Pulse",
    description: "Breathing orbital energy rings & luminous pointer-drawn particles"
  }
];
function normalizeCursorStyle(value) {
  if (value === "orbital" || value === "constellation" || value === "reticle" || value === "aura") {
    return value;
  }
  return "orbital";
}
function normalizeBackgroundPreset(value) {
  if (value === "nexus" || value === "aurora" || value === "starfield" || value === "constellation" || value === "waves" || value === "matrix" || value === "plasma") {
    return value;
  }
  return "nexus";
}
function getNextBackgroundPreset(current) {
  const idx = BACKGROUND_PRESETS.findIndex((p) => p.id === current);
  if (idx < 0) return BACKGROUND_PRESETS[0].id;
  return BACKGROUND_PRESETS[(idx + 1) % BACKGROUND_PRESETS.length].id;
}
function computeCursorVelocityStretch(vx, vy) {
  const safeVx = Number.isFinite(vx) ? vx : 0;
  const safeVy = Number.isFinite(vy) ? vy : 0;
  const speed = Math.hypot(safeVx, safeVy);
  if (speed < 1.2) {
    return { scaleX: 1, scaleY: 1, angleDeg: 0 };
  }
  const stretch = Math.min(0.32, speed * 85e-4);
  const scaleX = Number((1 + stretch).toFixed(3));
  const scaleY = Number((1 - stretch * 0.48).toFixed(3));
  const angleDeg = Number((Math.atan2(safeVy, safeVx) * 180 / Math.PI).toFixed(1));
  return { scaleX, scaleY, angleDeg };
}
function filterCommandItems(items, rawQuery) {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [...items];
  const scored = [];
  for (const item of items) {
    const titleLower = item.title.toLowerCase();
    const subtitleLower = (item.subtitle || "").toLowerCase();
    const groupLower = item.group.toLowerCase();
    const keywordsLower = (item.keywords || []).join(" ").toLowerCase();
    let score = 0;
    if (titleLower === q) score = 100;
    else if (titleLower.startsWith(q)) score = 80;
    else if (titleLower.includes(q)) score = 60;
    else if (keywordsLower.includes(q)) score = 45;
    else if (subtitleLower.includes(q) || groupLower.includes(q)) score = 30;
    if (score > 0) {
      scored.push({ item, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.item);
}
function computeSkillCategoryBreakdown(skills, orderedCategories) {
  const counts = /* @__PURE__ */ new Map();
  for (const cat of orderedCategories) {
    counts.set(cat, 0);
  }
  for (const skill of skills) {
    counts.set(skill.category, (counts.get(skill.category) || 0) + 1);
  }
  const maxCount = Math.max(1, ...Array.from(counts.values()));
  return orderedCategories.map((category) => {
    const count = counts.get(category) || 0;
    return {
      category,
      count,
      ratio: Number((count / maxCount).toFixed(3))
    };
  });
}
function computeGitHubLanguageBreakdown(repositories) {
  if (repositories.length === 0) return [];
  const buckets = /* @__PURE__ */ new Map();
  for (const repo of repositories) {
    const lang = (repo.language || "Other").trim() || "Other";
    const current = buckets.get(lang) || { repos: 0, stars: 0 };
    current.repos += 1;
    current.stars += Math.max(0, Number(repo.stargazers_count) || 0);
    buckets.set(lang, current);
  }
  const total = repositories.length;
  return Array.from(buckets.entries()).map(([language, stats]) => ({
    language,
    repos: stats.repos,
    stars: stats.stars,
    share: Number((stats.repos / total * 100).toFixed(1))
  })).sort((a, b) => b.repos - a.repos || b.stars - a.stars || a.language.localeCompare(b.language));
}
function computeGitHubUpdateActivity(repositories) {
  if (repositories.length === 0) return [];
  const counts = /* @__PURE__ */ new Map();
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  for (const repo of repositories) {
    const d = new Date(repo.updated_at);
    if (Number.isNaN(d.getTime())) continue;
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth();
    const key = `${year}-${String(month + 1).padStart(2, "0")}`;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, {
        sortKey: year * 100 + month,
        label: `${MONTHS[month]} ${String(year).slice(-2)}`,
        count: 1
      });
    }
  }
  return Array.from(counts.values()).sort((a, b) => a.sortKey - b.sortKey).slice(-6).map((entry) => ({
    period: entry.label,
    repositories: entry.count
  }));
}
function computeOrbitNodePosition(index, total, radiusPx, phaseRad = 0) {
  const safeTotal = Math.max(1, total);
  const safeRadius = Math.max(0, radiusPx);
  const angleRad = index / safeTotal * Math.PI * 2 + phaseRad;
  return {
    x: Number((Math.cos(angleRad) * safeRadius).toFixed(2)),
    y: Number((Math.sin(angleRad) * safeRadius).toFixed(2)),
    angleDeg: Number((angleRad * 180 / Math.PI % 360 + 360) % 360)
  };
}
function computeShowcaseProgress(activeIndex, totalItems) {
  if (totalItems <= 1) {
    return { index: 0, progress: 1, canPrev: false, canNext: false };
  }
  const index = Math.max(0, Math.min(totalItems - 1, Math.round(activeIndex)));
  const progress = Number(((index + 1) / totalItems).toFixed(3));
  return {
    index,
    progress,
    canPrev: index > 0,
    canNext: index < totalItems - 1
  };
}
function computeSpecularGlare(normalizedX, normalizedY) {
  const cx = Math.max(-0.5, Math.min(0.5, normalizedX));
  const cy = Math.max(-0.5, Math.min(0.5, normalizedY));
  const dist = Math.min(0.7071, Math.hypot(cx, cy));
  const glareX = Number(((0.5 - cx) * 100).toFixed(1));
  const glareY = Number(((0.5 - cy) * 100).toFixed(1));
  const angleDeg = Number((Math.atan2(cy, cx) * 180 / Math.PI + 135).toFixed(1));
  const opacity = Number(Math.min(0.26, 0.08 + dist * 0.28).toFixed(3));
  return { glareX, glareY, angleDeg, opacity };
}
const LIVE_TERMINAL_COMMANDS = [
  "python manage.py runserver --noreload",
  "uvicorn api.main:app --reload --port 8000",
  "npm run dev -- --host 0.0.0.0",
  "pytest -q && git push origin main"
];
function decayOrbSpinImpulse(currentBoost, dtSeconds) {
  const safeBoost = Math.max(0, Math.min(8, currentBoost));
  const safeDt = Math.max(0, Math.min(0.25, dtSeconds));
  const decayed = safeBoost * Math.exp(-3.2 * safeDt);
  return decayed < 0.01 ? 0 : Number(decayed.toFixed(4));
}
function splitTextForLetterReveal(text) {
  const rawWords = text.trim().split(/\s+/).filter(Boolean);
  let cursor = 0;
  return rawWords.map((word) => {
    const letters = Array.from(word).map((char) => {
      const entry = { char, index: cursor };
      cursor += 1;
      return entry;
    });
    cursor += 1;
    return {
      word,
      normalized: word.toLowerCase().replace(/[^a-z0-9]/gi, ""),
      letters
    };
  });
}
function sortProjects(projects, sortBy) {
  const copy = [...projects];
  switch (sortBy) {
    case "alpha":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case "views":
      return copy.sort((a, b) => (b.views || 0) - (a.views || 0) || a.name.localeCompare(b.name));
    case "live":
      return copy.sort((a, b) => {
        const aLive = a.liveUrl || a.status === "Live" ? 1 : 0;
        const bLive = b.liveUrl || b.status === "Live" ? 1 : 0;
        if (bLive !== aLive) return bLive - aLive;
        return Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name);
      });
    case "featured":
    default:
      return copy.sort(
        (a, b) => Number(b.featured) - Number(a.featured) || (b.views || 0) - (a.views || 0)
      );
  }
}
const MORPH_SHAPE_PATHS = [
  "M100,18 C142,18 176,46 180,92 C184,138 152,178 104,182 C56,186 20,150 20,102 C20,54 58,18 100,18 Z",
  "M104,22 C152,26 182,58 174,104 C166,150 134,182 90,178 C46,174 16,138 24,92 C32,46 56,18 104,22 Z",
  "M96,16 C138,24 178,44 182,88 C186,132 148,176 102,184 C56,192 22,158 18,110 C14,62 54,8 96,16 Z",
  "M102,20 C146,16 174,56 178,100 C182,144 144,180 96,180 C48,180 18,142 22,96 C26,50 58,24 102,20 Z"
];
function getMorphShapePath(step) {
  const safe = Number.isFinite(step) ? Math.abs(Math.floor(step)) : 0;
  return MORPH_SHAPE_PATHS[safe % MORPH_SHAPE_PATHS.length];
}
export {
  BACKGROUND_PRESETS,
  CURSOR_STYLES,
  GSAP_EASE,
  LIVE_TERMINAL_COMMANDS,
  MORPH_SHAPE_PATHS,
  MOTION_CONFIG,
  MOTION_CURVES,
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_INTENSITY_OPTIONS,
  MOTION_SPRING,
  MOTION_TIMING_MS,
  MOTION_TIMING_SEC,
  VIEWPORT_ONCE,
  clampTiltAngles,
  computeActiveChapterIndex,
  computeCursorVelocityStretch,
  computeGitHubLanguageBreakdown,
  computeGitHubUpdateActivity,
  computeMotionCapabilities,
  computeMotionIntensityMetrics,
  computeOrbitNodePosition,
  computeProgressRingOffset,
  computeRevealInitial,
  computeShowcaseProgress,
  computeSkillCategoryBreakdown,
  computeSpecularGlare,
  computeTimelineStrokeOffset,
  decayOrbSpinImpulse,
  fadeDown,
  fadeIn,
  fadeUp,
  filterCommandItems,
  getMorphShapePath,
  getNextBackgroundPreset,
  imageReveal,
  modalTransition,
  normalizeBackgroundPreset,
  normalizeCursorStyle,
  normalizeMotionIntensity,
  pageTransition,
  scaleIn,
  scaleMotionDuration,
  scrambleTextAtProgress,
  sortProjects,
  splitTextForLetterReveal,
  staggerContainer,
  staggerItem,
  textReveal
};
