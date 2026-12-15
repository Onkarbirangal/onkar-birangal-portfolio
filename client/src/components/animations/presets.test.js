import test from "node:test";
import assert from "node:assert/strict";
import {
  BACKGROUND_PRESETS,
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
  CURSOR_STYLES,
  decayOrbSpinImpulse,
  fadeIn,
  fadeUp,
  filterCommandItems,
  getMorphShapePath,
  getNextBackgroundPreset,
  imageReveal,
  LIVE_TERMINAL_COMMANDS,
  modalTransition,
  MORPH_SHAPE_PATHS,
  MOTION_CONFIG,
  MOTION_INTENSITY_OPTIONS,
  normalizeBackgroundPreset,
  normalizeCursorStyle,
  normalizeMotionIntensity,
  pageTransition,
  scaleMotionDuration,
  scrambleTextAtProgress,
  sortProjects,
  splitTextForLetterReveal,
  staggerContainer,
  textReveal
} from "./motionConfig.js";
import { getSoundCueSpec, SOUND_CUE_SPECS } from "./soundEngine.js";
import { BLOG_POSTS, filterBlogPosts } from "../../data/blogPosts.js";
import {
  ANIMATION_CONFIG,
  resolveReducedMotionConfig,
  resolveResponsiveMotionTier
} from "../../config/animationConfig.js";
test("computeMotionCapabilities disables motion when OS reduced-motion, userReducedMotion, or site toggle is off", () => {
  const osReduced = computeMotionCapabilities({
    viewportWidth: 1440,
    isTouchPointer: false,
    prefersReducedMotion: true,
    siteAnimationsEnabled: true
  });
  assert.equal(osReduced.mode, "reduced");
  assert.equal(osReduced.animationsActive, false);
  assert.equal(osReduced.allowCustomCursor, false);
  assert.equal(osReduced.allow3DHero, false);
  assert.equal(osReduced.allowSmoothScroll, false);
  assert.equal(osReduced.particleCount, 0);
  const userReduced = computeMotionCapabilities({
    viewportWidth: 1440,
    isTouchPointer: false,
    prefersReducedMotion: false,
    userReducedMotion: true,
    siteAnimationsEnabled: true
  });
  assert.equal(userReduced.mode, "reduced");
  assert.equal(userReduced.animationsActive, false);
  assert.equal(userReduced.allowSmoothScroll, false);
  const adminDisabled = computeMotionCapabilities({
    viewportWidth: 1920,
    isTouchPointer: false,
    prefersReducedMotion: false,
    siteAnimationsEnabled: false
  });
  assert.equal(adminDisabled.mode, "reduced");
  assert.equal(adminDisabled.animationsActive, false);
});
test("computeMotionCapabilities adapts smoothly across desktop, tablet, and mobile tiers", () => {
  const desktop = computeMotionCapabilities({
    viewportWidth: 1440,
    isTouchPointer: false,
    prefersReducedMotion: false,
    siteAnimationsEnabled: true,
    hardwareConcurrency: 8
  });
  assert.equal(desktop.tier, "desktop");
  assert.equal(desktop.mode, "full");
  assert.equal(desktop.allowCustomCursor, true);
  assert.equal(desktop.allow3DHero, true);
  assert.equal(desktop.allowSmoothScroll, true);
  assert.equal(desktop.particleCount, 44);
  const tablet = computeMotionCapabilities({
    viewportWidth: 820,
    isTouchPointer: true,
    prefersReducedMotion: false,
    siteAnimationsEnabled: true,
    hardwareConcurrency: 6
  });
  assert.equal(tablet.tier, "tablet");
  assert.equal(tablet.mode, "balanced");
  assert.equal(tablet.allowCustomCursor, false);
  assert.equal(tablet.allow3DHero, false);
  assert.equal(tablet.allowSmoothScroll, false);
  assert.equal(tablet.particleCount, 24);
  const mobile = computeMotionCapabilities({
    viewportWidth: 390,
    isTouchPointer: true,
    prefersReducedMotion: false,
    siteAnimationsEnabled: true,
    hardwareConcurrency: 4
  });
  assert.equal(mobile.tier, "mobile");
  assert.equal(mobile.allowParallax, false);
  assert.equal(mobile.allow3DHero, false);
  assert.equal(mobile.allowSmoothScroll, false);
  assert.equal(mobile.particleCount, 14);
});
test("clampTiltAngles constrains extreme inputs to safe 3D rotation bounds", () => {
  assert.deepEqual(clampTiltAngles(0, 0, 5), { rotateX: 0, rotateY: 0 });
  assert.deepEqual(clampTiltAngles(2, -2, 5), { rotateX: 5, rotateY: 5 });
  assert.deepEqual(clampTiltAngles(-1, 1, 4.5), { rotateX: -4.5, rotateY: -4.5 });
});
test("computeRevealInitial produces accurate directional offsets and clamps extreme distances", () => {
  assert.deepEqual(computeRevealInitial("up", 24), { x: 0, y: 24, scale: 1 });
  assert.deepEqual(computeRevealInitial("down", 20), { x: 0, y: -20, scale: 1 });
  assert.deepEqual(computeRevealInitial("left", 30), { x: 30, y: 0, scale: 1 });
  assert.deepEqual(computeRevealInitial("right", 30), { x: -30, y: 0, scale: 1 });
  assert.deepEqual(computeRevealInitial("scale", 20), { x: 0, y: 9, scale: 0.94 });
  assert.deepEqual(computeRevealInitial("up", 999), { x: 0, y: 80, scale: 1 });
});
test("computeProgressRingOffset clamps progress and computes exact SVG dash offsets", () => {
  const start = computeProgressRingOffset(0, 20);
  assert.equal(start.dashOffset, start.circumference);
  const full = computeProgressRingOffset(1, 20);
  assert.equal(full.dashOffset, 0);
  const over = computeProgressRingOffset(1.8, 20);
  assert.equal(over.dashOffset, 0);
  const half = computeProgressRingOffset(0.5, 20);
  assert.ok(Math.abs(half.dashOffset - half.circumference / 2) < 0.05);
});
test("computeTimelineStrokeOffset clamps scroll progress for SVG path drawing", () => {
  assert.equal(computeTimelineStrokeOffset(0, 1e3), 1e3);
  assert.equal(computeTimelineStrokeOffset(0.5, 1e3), 500);
  assert.equal(computeTimelineStrokeOffset(1, 1e3), 0);
  assert.equal(computeTimelineStrokeOffset(-0.4, 800), 800);
  assert.equal(computeTimelineStrokeOffset(1.5, 800), 0);
});
test("scrambleTextAtProgress preserves length/punctuation and settles cleanly at progress=1", () => {
  const target = "04. Project Portfolio";
  const mid = scrambleTextAtProgress(target, 0.5, 2);
  assert.equal(mid.length, target.length);
  assert.ok(mid.startsWith("04. Projec"));
  assert.equal(scrambleTextAtProgress(target, 1, 2), target);
});
test("computeActiveChapterIndex resolves the latest section past the activation threshold", () => {
  assert.equal(computeActiveChapterIndex([], 220), 0);
  assert.equal(computeActiveChapterIndex([0, 700, 1500, 2300], 220), 0);
  assert.equal(computeActiveChapterIndex([-900, -100, 180, 900], 220), 2);
  assert.equal(computeActiveChapterIndex([-1800, -1100, -400, -50], 220), 3);
});
test("core motion presets expose valid hidden/visible and page/modal states", () => {
  assert.ok(fadeIn.hidden && fadeIn.visible);
  assert.ok(fadeUp.hidden && fadeUp.visible);
  assert.ok(staggerContainer.visible);
  assert.ok(textReveal.hidden && textReveal.visible);
  assert.ok(imageReveal.hidden && imageReveal.visible);
  assert.ok(pageTransition.initial && pageTransition.animate && pageTransition.exit);
  assert.ok(modalTransition.initial && modalTransition.animate && modalTransition.exit);
});
test("normalizeCursorStyle and normalizeBackgroundPreset validate presets safely", () => {
  assert.equal(CURSOR_STYLES.length, 4);
  assert.equal(BACKGROUND_PRESETS.length, 7);
  assert.equal(normalizeCursorStyle("reticle"), "reticle");
  assert.equal(normalizeCursorStyle("constellation"), "constellation");
  assert.equal(normalizeCursorStyle("invalid"), "orbital");
  assert.equal(normalizeBackgroundPreset("nexus"), "nexus");
  assert.equal(normalizeBackgroundPreset("starfield"), "starfield");
  assert.equal(normalizeBackgroundPreset("waves"), "waves");
  assert.equal(normalizeBackgroundPreset("matrix"), "matrix");
  assert.equal(normalizeBackgroundPreset("plasma"), "plasma");
  assert.equal(normalizeBackgroundPreset(null), "nexus");
});
test("computeCursorVelocityStretch clamps fast sweeps and stays neutral at rest", () => {
  assert.deepEqual(computeCursorVelocityStretch(0.2, 0.1), {
    scaleX: 1,
    scaleY: 1,
    angleDeg: 0
  });
  const fastRight = computeCursorVelocityStretch(200, 0);
  assert.equal(fastRight.scaleX, 1.32);
  assert.ok(fastRight.scaleY < 1 && fastRight.scaleY >= 0.8);
  assert.equal(fastRight.angleDeg, 0);
  const down = computeCursorVelocityStretch(0, 20);
  assert.equal(down.angleDeg, 90);
});
test("filterCommandItems ranks exact and prefix matches above keyword matches", () => {
  const items = [
    { id: "1", title: "Silk Waves", group: "Background", keywords: ["ocean", "animation"] },
    { id: "2", title: "EduSphere LMS Pro", group: "Projects", keywords: ["django", "python"] },
    { id: "3", title: "Django Skills", group: "Section", keywords: ["backend"] }
  ];
  assert.equal(filterCommandItems(items, "").length, 3);
  const djangoMatches = filterCommandItems(items, "django");
  assert.equal(djangoMatches.length, 2);
  assert.equal(djangoMatches[0].id, "3");
  assert.equal(djangoMatches[1].id, "2");
  const waveMatches = filterCommandItems(items, "ocean");
  assert.equal(waveMatches.length, 1);
  assert.equal(waveMatches[0].id, "1");
});
test("computeSkillCategoryBreakdown computes accurate counts and relative fill ratios per ordered domain", () => {
  const result = computeSkillCategoryBreakdown(
    [
      { category: "Backend" },
      { category: "Backend" },
      { category: "Backend" },
      { category: "Frontend" },
      { category: "Frontend" },
      { category: "Databases" }
    ],
    ["Backend", "Frontend", "Databases"]
  );
  assert.equal(result.length, 3);
  assert.equal(result[0].category, "Backend");
  assert.equal(result[0].count, 3);
  assert.equal(result[0].ratio, 1);
  assert.equal(result[1].category, "Frontend");
  assert.equal(result[1].count, 2);
  assert.equal(result[1].ratio, 0.667);
  assert.equal(result[2].category, "Databases");
  assert.equal(result[2].count, 1);
  assert.equal(result[2].ratio, 0.333);
  assert.deepEqual(computeSkillCategoryBreakdown([], []), []);
});
test("computeGitHubLanguageBreakdown and computeGitHubUpdateActivity aggregate real repo data accurately", () => {
  const repos = [
    { language: "Python", stargazers_count: 5, updated_at: "2026-03-15T10:00:00Z" },
    { language: "Python", stargazers_count: 3, updated_at: "2026-03-02T10:00:00Z" },
    { language: "TypeScript", stargazers_count: 2, updated_at: "2026-02-18T10:00:00Z" },
    { language: null, stargazers_count: 0, updated_at: "2026-01-11T10:00:00Z" }
  ];
  const langs = computeGitHubLanguageBreakdown(repos);
  assert.equal(langs.length, 3);
  assert.equal(langs[0].language, "Python");
  assert.equal(langs[0].repos, 2);
  assert.equal(langs[0].stars, 8);
  assert.equal(langs[0].share, 50);
  assert.equal(langs[1].language, "TypeScript");
  assert.equal(langs[2].language, "Other");
  const activity = computeGitHubUpdateActivity(repos);
  assert.equal(activity.length, 3);
  assert.equal(activity[0].period, "Jan 26");
  assert.equal(activity[0].repositories, 1);
  assert.equal(activity[2].period, "Mar 26");
  assert.equal(activity[2].repositories, 2);
  assert.deepEqual(computeGitHubLanguageBreakdown([]), []);
  assert.deepEqual(computeGitHubUpdateActivity([]), []);
});
test("filterBlogPosts filters cleanly by category and case-insensitive keyword query", () => {
  assert.equal(filterBlogPosts(BLOG_POSTS, "All", "").length, BLOG_POSTS.length);
  const aiOnly = filterBlogPosts(BLOG_POSTS, "Applied AI", "");
  assert.equal(aiOnly.length, 1);
  assert.equal(aiOnly[0].category, "Applied AI");
  const fastApiMatches = filterBlogPosts(BLOG_POSTS, "All", "fastapi");
  assert.equal(fastApiMatches.length, 1);
  assert.ok(fastApiMatches[0].title.includes("FastAPI"));
  const noMatch = filterBlogPosts(BLOG_POSTS, "Full-Stack", "django-orm-nonexistent");
  assert.equal(noMatch.length, 0);
});
test("motion intensity normalization supports Low/Medium/High and maps legacy Calm/Fluid/Hyper cleanly", () => {
  assert.equal(MOTION_INTENSITY_OPTIONS.length, 3);
  assert.equal(normalizeMotionIntensity("low"), "low");
  assert.equal(normalizeMotionIntensity("medium"), "medium");
  assert.equal(normalizeMotionIntensity("high"), "high");
  assert.equal(normalizeMotionIntensity("calm"), "low");
  assert.equal(normalizeMotionIntensity("fluid"), "medium");
  assert.equal(normalizeMotionIntensity("hyper"), "high");
  assert.equal(normalizeMotionIntensity("unknown"), "medium");
  const low = computeMotionIntensityMetrics("low");
  const medium = computeMotionIntensityMetrics("medium");
  const high = computeMotionIntensityMetrics("high");
  assert.ok(low.speedMultiplier < medium.speedMultiplier);
  assert.ok(high.speedMultiplier > medium.speedMultiplier);
  assert.ok(low.durationScale > medium.durationScale);
  assert.ok(high.durationScale < medium.durationScale);
  assert.ok(high.tiltMultiplier > low.tiltMultiplier);
  assert.ok(high.particleDensityScale > low.particleDensityScale);
});
test("computeSpecularGlare maps pointer offsets cleanly to opposite holographic reflection coordinates", () => {
  const center = computeSpecularGlare(0, 0);
  assert.equal(center.glareX, 50);
  assert.equal(center.glareY, 50);
  assert.ok(center.opacity > 0 && center.opacity <= 0.26);
  const corner = computeSpecularGlare(0.5, -0.5);
  assert.equal(corner.glareX, 0);
  assert.equal(corner.glareY, 100);
  assert.ok(corner.opacity > center.opacity && corner.opacity <= 0.26);
});
test("decayOrbSpinImpulse decays spin bursts smoothly toward zero and LIVE_TERMINAL_COMMANDS is populated", () => {
  assert.ok(LIVE_TERMINAL_COMMANDS.length >= 4);
  const afterStep = decayOrbSpinImpulse(4, 0.1);
  assert.ok(afterStep > 2 && afterStep < 4);
  assert.equal(decayOrbSpinImpulse(5e-3, 0.1), 0);
  assert.ok(decayOrbSpinImpulse(99, 0.05) <= 8);
});
test("getNextBackgroundPreset cycles cleanly through all 7 live background worlds and wraps around", () => {
  let current = BACKGROUND_PRESETS[0].id;
  const visited = /* @__PURE__ */ new Set([current]);
  for (let i = 0; i < BACKGROUND_PRESETS.length - 1; i++) {
    current = getNextBackgroundPreset(current);
    visited.add(current);
  }
  assert.equal(visited.size, BACKGROUND_PRESETS.length);
  assert.equal(getNextBackgroundPreset(current), BACKGROUND_PRESETS[0].id);
});
test("splitTextForLetterReveal preserves word groups and sequential indices", () => {
  const words = splitTextForLetterReveal("Hi, I'm Onkar");
  assert.equal(words.length, 3);
  assert.equal(words[0].word, "Hi,");
  assert.equal(words[0].normalized, "hi");
  assert.equal(words[2].word, "Onkar");
  assert.equal(words[2].letters.length, 5);
  assert.ok(words[2].letters[0].index > words[1].letters[words[1].letters.length - 1].index);
});
test("sortProjects sorts projects non-destructively across featured, alpha, views, and live modes", () => {
  const sample = [
    { name: "Zeta App", featured: false, views: 50, status: "Completed", liveUrl: "" },
    { name: "Alpha LMS", featured: true, views: 120, status: "Live", liveUrl: "https://a.dev" },
    { name: "Beta API", featured: false, views: 300, status: "Live", liveUrl: "https://b.dev" }
  ];
  assert.equal(sortProjects(sample, "alpha")[0].name, "Alpha LMS");
  assert.equal(sortProjects(sample, "views")[0].name, "Beta API");
  assert.equal(sortProjects(sample, "featured")[0].name, "Alpha LMS");
  assert.equal(sortProjects(sample, "live")[0].name, "Alpha LMS");
  assert.equal(sample[0].name, "Zeta App");
});
test("MOTION_CONFIG and scaleMotionDuration stay within V7 fast/standard/cinematic timing envelopes", () => {
  assert.equal(MOTION_CONFIG.performance.targetFps, 60);
  assert.equal(MOTION_CONFIG.performance.mobileDisable3D, true);
  for (const intensity of ["low", "medium", "high"]) {
    const fast = scaleMotionDuration("fast", intensity);
    const standard = scaleMotionDuration("standard", intensity);
    const cinematic = scaleMotionDuration("cinematic", intensity);
    assert.ok(fast >= 0.15 && fast <= 0.25, `fast=${fast}`);
    assert.ok(standard >= 0.3 && standard <= 0.5, `standard=${standard}`);
    assert.ok(cinematic >= 0.6 && cinematic <= 1, `cinematic=${cinematic}`);
  }
  assert.ok(scaleMotionDuration("standard", "high") < scaleMotionDuration("standard", "low"));
});
test("computeOrbitNodePosition places nodes evenly along the orbital circle", () => {
  const n0 = computeOrbitNodePosition(0, 4, 100, 0);
  const n1 = computeOrbitNodePosition(1, 4, 100, 0);
  const n2 = computeOrbitNodePosition(2, 4, 100, 0);
  assert.deepEqual({ x: n0.x, y: n0.y }, { x: 100, y: 0 });
  assert.deepEqual({ x: n1.x, y: n1.y }, { x: 0, y: 100 });
  assert.deepEqual({ x: n2.x, y: n2.y }, { x: -100, y: 0 });
});
test("computeShowcaseProgress clamps indices and exposes accurate prev/next flags", () => {
  assert.deepEqual(computeShowcaseProgress(-2, 5), {
    index: 0,
    progress: 0.2,
    canPrev: false,
    canNext: true
  });
  assert.deepEqual(computeShowcaseProgress(2, 5), {
    index: 2,
    progress: 0.6,
    canPrev: true,
    canNext: true
  });
  assert.deepEqual(computeShowcaseProgress(99, 5), {
    index: 4,
    progress: 1,
    canPrev: true,
    canNext: false
  });
});
test("V8 MorphingShape paths and procedural sound cues are valid and bounded", () => {
  assert.equal(MOTION_CONFIG.version, "8.0.0");
  assert.equal(MORPH_SHAPE_PATHS.length, 4);
  for (const path of MORPH_SHAPE_PATHS) {
    assert.ok(path.startsWith("M") && path.endsWith("Z"));
  }
  assert.equal(getMorphShapePath(0), MORPH_SHAPE_PATHS[0]);
  assert.equal(getMorphShapePath(4), MORPH_SHAPE_PATHS[0]);
  assert.equal(getMorphShapePath(-1), MORPH_SHAPE_PATHS[1]);
  assert.equal(getMorphShapePath(Number.NaN), MORPH_SHAPE_PATHS[0]);
  const cues = ["click", "hover", "toggle", "success"];
  for (const cue of cues) {
    const spec = getSoundCueSpec(cue);
    assert.equal(spec.cue, SOUND_CUE_SPECS[cue].cue);
    assert.ok(spec.frequenciesHz.length >= 1);
    assert.ok(spec.durationSec > 0 && spec.durationSec <= 0.25);
    assert.ok(spec.gain > 0 && spec.gain <= 0.06);
  }
});
test("Ultra Motion V5 animationConfig enforces bounded durations and responsive/reduced tiers", () => {
  assert.ok(ANIMATION_CONFIG.durations.micro < ANIMATION_CONFIG.durations.fast);
  assert.ok(ANIMATION_CONFIG.durations.fast < ANIMATION_CONFIG.durations.standard);
  assert.ok(ANIMATION_CONFIG.durations.standard < ANIMATION_CONFIG.durations.cinematic);
  assert.equal(ANIMATION_CONFIG.viewport.once, true);

  const mobile = resolveResponsiveMotionTier(360, false);
  assert.equal(mobile.tier, "mobile");
  assert.equal(mobile.allow3D, false);
  assert.equal(mobile.allowCursor, false);
  assert.equal(mobile.allowFloating, false);

  const tablet = resolveResponsiveMotionTier(768, false);
  assert.equal(tablet.tier, "tablet");
  assert.equal(tablet.allow3D, false);
  assert.equal(tablet.allowCursor, false);

  const desktop = resolveResponsiveMotionTier(1440, false);
  assert.equal(desktop.tier, "desktop");
  assert.equal(desktop.allow3D, true);
  assert.equal(desktop.allowCursor, true);
  assert.equal(desktop.allowParallax, true);
  assert.equal(desktop.allowFloating, true);

  const reduced = resolveResponsiveMotionTier(1440, true);
  assert.equal(reduced.tier, "reduced");
  assert.equal(reduced.allow3D, false);
  assert.equal(reduced.allowCursor, false);
  assert.equal(reduced.particleDensity, 0);
  assert.equal(reduced.durationScale, 0);

  const reducedCfg = resolveReducedMotionConfig(true);
  assert.equal(reducedCfg.enabled, false);
  assert.equal(reducedCfg.allowBlur, false);
  assert.equal(reducedCfg.allow3D, false);
  assert.equal(reducedCfg.stagger, 0);

  const activeCfg = resolveReducedMotionConfig(false);
  assert.equal(activeCfg.enabled, true);
  assert.equal(activeCfg.allow3D, true);
  assert.ok(activeCfg.duration > 0);
});
