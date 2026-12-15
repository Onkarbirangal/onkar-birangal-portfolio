// Centralized Ultra Motion V5 animation configuration
// Single source of truth for durations, easings, delays, staggers, and reduced-motion behavior.

export const ANIMATION_DURATIONS = {
  instant: 0.01,
  micro: 0.16,
  fast: 0.28,
  standard: 0.52,
  cinematic: 0.78,
  slow: 1.05,
};

export const ANIMATION_EASINGS = {
  cinematic: [0.22, 1, 0.36, 1],
  snappy: [0.2, 0.85, 0.25, 1],
  smooth: [0.4, 0, 0.2, 1],
  gsapCinematic: 'power3.out',
  gsapSmooth: 'power2.out',
};

export const ANIMATION_SPRINGS = {
  magnetic: { stiffness: 260, damping: 20, mass: 0.6 },
  snappy: { type: 'spring', stiffness: 420, damping: 30, mass: 0.7 },
  gentle: { type: 'spring', stiffness: 180, damping: 24, mass: 0.9 },
};

export const ANIMATION_DELAYS = {
  none: 0,
  short: 0.08,
  medium: 0.16,
  long: 0.28,
};

export const ANIMATION_STAGGERS = {
  character: 0.018,
  word: 0.042,
  line: 0.09,
  card: 0.065,
  list: 0.05,
};

export const ANIMATION_VIEWPORT = {
  once: true,
  amount: 0.16,
  margin: '0px 0px -48px 0px',
};

export const RESPONSIVE_MOTION_TIERS = {
  desktop: {
    minWidth: 1024,
    allow3D: true,
    allowCursor: true,
    allowParallax: true,
    allowFloating: true,
    particleDensity: 1,
  },
  tablet: {
    minWidth: 768,
    allow3D: false,
    allowCursor: false,
    allowParallax: false,
    allowFloating: true,
    particleDensity: 0.55,
  },
  mobile: {
    minWidth: 0,
    allow3D: false,
    allowCursor: false,
    allowParallax: false,
    allowFloating: false,
    particleDensity: 0.3,
  },
};

export function resolveResponsiveMotionTier(viewportWidth = 1440, reducedMotion = false) {
  if (reducedMotion) {
    return {
      tier: 'reduced',
      allow3D: false,
      allowCursor: false,
      allowParallax: false,
      allowFloating: false,
      particleDensity: 0,
      durationScale: 0,
    };
  }
  if (viewportWidth >= RESPONSIVE_MOTION_TIERS.desktop.minWidth) {
    return { tier: 'desktop', ...RESPONSIVE_MOTION_TIERS.desktop, durationScale: 1 };
  }
  if (viewportWidth >= RESPONSIVE_MOTION_TIERS.tablet.minWidth) {
    return { tier: 'tablet', ...RESPONSIVE_MOTION_TIERS.tablet, durationScale: 0.85 };
  }
  return { tier: 'mobile', ...RESPONSIVE_MOTION_TIERS.mobile, durationScale: 0.72 };
}

export function resolveReducedMotionConfig(reducedMotion = false) {
  if (reducedMotion) {
    return {
      enabled: false,
      duration: ANIMATION_DURATIONS.instant,
      stagger: 0,
      allowBlur: false,
      allowParallax: false,
      allow3D: false,
      allowCursor: false,
    };
  }
  return {
    enabled: true,
    duration: ANIMATION_DURATIONS.standard,
    stagger: ANIMATION_STAGGERS.card,
    allowBlur: true,
    allowParallax: true,
    allow3D: true,
    allowCursor: true,
  };
}

export const ANIMATION_CONFIG = {
  durations: ANIMATION_DURATIONS,
  easings: ANIMATION_EASINGS,
  springs: ANIMATION_SPRINGS,
  delays: ANIMATION_DELAYS,
  staggers: ANIMATION_STAGGERS,
  viewport: ANIMATION_VIEWPORT,
  tiers: RESPONSIVE_MOTION_TIERS,
};

export default ANIMATION_CONFIG;
