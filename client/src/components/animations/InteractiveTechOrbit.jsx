import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Braces,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  Layout,
  Server,
  Terminal,
  Zap
} from "lucide-react";
import { useMotion } from "./MotionProvider";
import {
  computeOrbitNodePosition,
  MOTION_EASE,
  scaleMotionDuration
} from "./motionConfig";
const ORBIT_NODES = [
  {
    id: "python",
    name: "Python",
    shortLabel: "Python",
    category: "Programming",
    ring: "inner",
    focus: "Primary backend language powering Django APIs, FastAPI services, and AI workflows.",
    icon: Terminal,
    accent: "#22D3EE"
  },
  {
    id: "django",
    name: "Django & DRF",
    shortLabel: "Django",
    category: "Backend",
    ring: "inner",
    focus: "Production REST APIs, ORM data modeling, authentication, and admin architectures.",
    icon: Server,
    accent: "#8B5CF6"
  },
  {
    id: "react",
    name: "React.js",
    shortLabel: "React",
    category: "Frontend",
    ring: "inner",
    focus: "Component-driven single-page interfaces with fluid motion and modular state.",
    icon: Zap,
    accent: "#22D3EE"
  },
  {
    id: "node",
    name: "Node.js & Express",
    shortLabel: "Node.js",
    category: "Backend",
    ring: "inner",
    focus: "Real-time WebRTC signaling, REST microservices, and full-stack MERN APIs.",
    icon: Globe,
    accent: "#A78BFA"
  },
  {
    id: "fastapi",
    name: "FastAPI",
    shortLabel: "FastAPI",
    category: "Backend",
    ring: "outer",
    focus: "High-throughput async Python endpoints with typed Pydantic request validation.",
    icon: Zap,
    accent: "#22D3EE"
  },
  {
    id: "mongodb",
    name: "MongoDB",
    shortLabel: "MongoDB",
    category: "Databases",
    ring: "outer",
    focus: "Document schemas, Mongoose indexing, and flexible portfolio/CMS data stores.",
    icon: Database,
    accent: "#8B5CF6"
  },
  {
    id: "mysql",
    name: "MySQL & SQL",
    shortLabel: "SQL",
    category: "Databases",
    ring: "outer",
    focus: "Normalized relational design, complex joins, and transactional integrity.",
    icon: Database,
    accent: "#06B6D4"
  },
  {
    id: "javascript",
    name: "JavaScript / TS",
    shortLabel: "JS / TS",
    category: "Programming",
    ring: "outer",
    focus: "Modern ESNext & strict TypeScript across client SPAs and Node servers.",
    icon: Braces,
    accent: "#A78BFA"
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    shortLabel: "Tailwind",
    category: "Frontend",
    ring: "outer",
    focus: "Design-token responsive layouts, dual-theme contrast systems, and micro-motion.",
    icon: Layout,
    accent: "#22D3EE"
  },
  {
    id: "git",
    name: "Git & Architecture",
    shortLabel: "Git",
    category: "Tools",
    ring: "outer",
    focus: "Clean modular version control, code review discipline, and CI/CD deployment.",
    icon: GitBranch,
    accent: "#8B5CF6"
  }
];
function InteractiveTechOrbit({
  selectedCategory,
  onSelectCategory
}) {
  const { animationsEnabled, motionIntensity, intensityMetrics } = useMotion();
  const [activeId, setActiveId] = useState("python");
  const [paused, setPaused] = useState(false);
  const stageRef = useRef(null);
  const nodeRefs = useRef({});
  const pausedRef = useRef(false);
  pausedRef.current = paused;
  const speedRef = useRef(intensityMetrics.speedMultiplier);
  speedRef.current = intensityMetrics.speedMultiplier;
  const innerNodes = useMemo(() => ORBIT_NODES.filter((n) => n.ring === "inner"), []);
  const outerNodes = useMemo(() => ORBIT_NODES.filter((n) => n.ring === "outer"), []);
  const activeNode = useMemo(
    () => ORBIT_NODES.find((n) => n.id === activeId) || ORBIT_NODES[0],
    [activeId]
  );
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let rafId = 0;
    let isVisible = true;
    let phaseInner = -Math.PI * 0.25;
    let phaseOuter = Math.PI * 0.12;
    let lastTime = performance.now();
    const positionNodes = () => {
      const stageW = stage.clientWidth || 320;
      const ultraCompact = stageW < 300;
      const compact = stageW < 360;
      const innerR = ultraCompact ? 48 : compact ? 60 : 74;
      const outerR = ultraCompact ? Math.max(88, Math.min(104, Math.floor(stageW * 0.36))) : compact ? 122 : 150;
      innerNodes.forEach((node, idx) => {
        const el = nodeRefs.current[node.id];
        if (!el) return;
        const pos = computeOrbitNodePosition(idx, innerNodes.length, innerR, phaseInner);
        el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      });
      outerNodes.forEach((node, idx) => {
        const el = nodeRefs.current[node.id];
        if (!el) return;
        const pos = computeOrbitNodePosition(idx, outerNodes.length, outerR, phaseOuter);
        el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      });
    };
    positionNodes();
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => {
      positionNodes();
    }) : null;
    resizeObserver?.observe(stage);
    const intersectionObserver = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    ) : null;
    intersectionObserver?.observe(stage);
    if (!animationsEnabled) {
      return () => {
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();
      };
    }
    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1e3));
      lastTime = now;
      if (document.hidden || !isVisible || pausedRef.current) return;
      phaseInner += dt * 0.28 * speedRef.current;
      phaseOuter -= dt * 0.19 * speedRef.current;
      positionNodes();
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
    };
  }, [animationsEnabled, innerNodes, outerNodes]);
  const ActiveIcon = activeNode.icon;
  const fastSec = scaleMotionDuration("fast", motionIntensity);
  return <div
    data-testid="interactive-tech-orbit"
    className="rounded-2xl border border-slate-200/90 dark:border-white/12 bg-white/88 dark:bg-[#101728]/86 p-5 sm:p-6 shadow-lg shadow-slate-900/5 dark:shadow-black/25"
  >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {
    /* Left: Touch-Friendly Tech Matrix on Phones (<640px) */
  }
        <div className="sm:hidden space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>Tap a technology node</span>
            {selectedCategory !== "All" && <button
    type="button"
    onClick={() => onSelectCategory("All")}
    className="cursor-pointer text-[#7C3AED] dark:text-[#22D3EE] hover:underline"
  >
                Reset
              </button>}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {ORBIT_NODES.map((node) => {
    const Icon = node.icon;
    const isSelected = activeId === node.id;
    const isCategoryMatch = selectedCategory === node.category;
    return <button
      key={`mobile-${node.id}`}
      type="button"
      aria-label={`Inspect ${node.name} in ${node.category}`}
      aria-pressed={isSelected}
      onClick={() => {
        setActiveId(node.id);
        onSelectCategory(node.category);
      }}
      className={`cursor-pointer flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-mono font-medium transition-colors min-h-[42px] ${isSelected ? "border-[#22D3EE] bg-white dark:bg-[#172138] text-slate-950 dark:text-white shadow-md shadow-[#22D3EE]/15" : isCategoryMatch ? "border-[#8B5CF6]/70 bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/20 text-slate-900 dark:text-white" : "border-slate-200/95 dark:border-white/14 bg-slate-50/90 dark:bg-[#11182A]/95 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6]"}`}
    >
                  <Icon
      className="w-3.5 h-3.5 shrink-0"
      style={{ color: node.accent }}
      aria-hidden="true"
    />
                  <span className="truncate">{node.shortLabel}</span>
                </button>;
  })}
          </div>
        </div>

        {
    /* Left: Dual-ring Interactive Technology Orbit Stage (Tablet & Desktop >=640px) */
  }
        <div
    ref={stageRef}
    onMouseEnter={() => setPaused(true)}
    onMouseLeave={() => setPaused(false)}
    onFocusCapture={() => setPaused(true)}
    onBlurCapture={() => setPaused(false)}
    className="hidden sm:flex lg:col-span-6 relative mx-auto w-full max-w-[390px] h-[364px] items-center justify-center select-none overflow-hidden"
  >
          {
    /* Ambient radial glow behind central core */
  }
          <div
    aria-hidden="true"
    className="pointer-events-none absolute w-44 h-44 rounded-full opacity-45 dark:opacity-65"
    style={{
      background: "radial-gradient(circle, rgba(139, 92, 246, 0.28) 0%, rgba(34, 211, 238, 0.12) 48%, transparent 72%)"
    }}
  />

          {
    /* Inner & outer orbital guide tracks */
  }
          <div
    aria-hidden="true"
    className="pointer-events-none absolute w-[148px] h-[148px] rounded-full border border-dashed border-[#8B5CF6]/35 dark:border-[#8B5CF6]/40"
  />
          <div
    aria-hidden="true"
    className="pointer-events-none absolute w-[300px] h-[300px] rounded-full border border-slate-300/80 dark:border-white/12"
  />

          {
    /* Center Core Hub */
  }
          <button
    type="button"
    onClick={() => onSelectCategory("All")}
    aria-label="Reset skill filter to All technologies"
    className="cursor-pointer relative z-10 w-[72px] h-[72px] rounded-full border border-[#8B5CF6]/45 bg-gradient-to-br from-[#8B5CF6]/15 via-white to-[#22D3EE]/15 dark:from-[#8B5CF6]/25 dark:via-[#12192B] dark:to-[#22D3EE]/20 shadow-md shadow-[#8B5CF6]/15 flex flex-col items-center justify-center text-center hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
  >
            <Cpu className="w-4 h-4 text-[#7C3AED] dark:text-[#22D3EE]" aria-hidden="true" />
            <span className="font-mono text-[9.5px] font-semibold text-slate-900 dark:text-white mt-0.5 leading-tight">
              Full-Stack
            </span>
          </button>

          {
    /* Orbiting Technology Nodes */
  }
          {ORBIT_NODES.map((node) => {
    const Icon = node.icon;
    const isSelected = activeId === node.id;
    const isCategoryMatch = selectedCategory === node.category;
    return <button
      key={node.id}
      ref={(el) => {
        nodeRefs.current[node.id] = el;
      }}
      type="button"
      aria-label={`Inspect ${node.name} in ${node.category}`}
      aria-pressed={isSelected}
      onMouseEnter={() => setActiveId(node.id)}
      onFocus={() => setActiveId(node.id)}
      onClick={() => {
        setActiveId(node.id);
        onSelectCategory(node.category);
      }}
      className={`cursor-pointer absolute left-1/2 top-1/2 z-20 inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10.5px] font-mono font-medium whitespace-nowrap transition-[border-color,background-color,box-shadow,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] ${isSelected ? "border-[#22D3EE] bg-white dark:bg-[#172138] text-slate-950 dark:text-white shadow-lg shadow-[#22D3EE]/20 z-30" : isCategoryMatch ? "border-[#8B5CF6]/70 bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/20 text-slate-900 dark:text-white" : "border-slate-200/95 dark:border-white/14 bg-white/95 dark:bg-[#11182A]/95 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6]"}`}
    >
                <Icon
      className="w-3 h-3 shrink-0"
      style={{ color: node.accent }}
      aria-hidden="true"
    />
                <span>{node.shortLabel}</span>
              </button>;
  })}
        </div>

        {
    /* Right: Active Orbit Node Inspector */
  }
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-1">
            <p className="font-mono text-xs text-[#7C3AED] dark:text-[#22D3EE]">
              Interactive Technology Orbit
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white tracking-tight">
              Explore the Engineering Ecosystem
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A1A9BB]">
              Hover to pause the orbit or select any technology node to inspect its role and filter
              matching skills below.
            </p>
          </div>

          <motion.div
    key={activeNode.id}
    initial={animationsEnabled ? { opacity: 0.35, y: 6 } : false}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: fastSec, ease: MOTION_EASE.snappy }}
    className="rounded-xl border border-slate-200/90 dark:border-white/12 bg-slate-50/85 dark:bg-[#0B1120]/85 p-4 space-y-3"
  >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#8B5CF6]/12 dark:bg-[#22D3EE]/12 border border-[#8B5CF6]/20 dark:border-[#22D3EE]/25">
                    <ActiveIcon
    className="w-4 h-4"
    style={{ color: activeNode.accent }}
    aria-hidden="true"
  />
                  </span>
                  <div>
                    <h4 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                      {activeNode.name}
                    </h4>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {activeNode.category} · {activeNode.ring === "inner" ? "Core Stack" : "Ecosystem"}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[11px] font-medium text-[#7C3AED] dark:text-[#22D3EE]">
                  {activeNode.ring === "inner" ? "Core Stack" : "Ecosystem"}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
                {activeNode.focus}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
    type="button"
    onClick={() => onSelectCategory(activeNode.category)}
    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#8B5CF6] text-white text-xs font-semibold hover:bg-[#7C3AED] transition-colors whitespace-nowrap"
  >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Filter {activeNode.category} Skills</span>
                </button>
                {selectedCategory !== "All" && <button
    type="button"
    onClick={() => onSelectCategory("All")}
    className="cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#7C3AED] dark:hover:text-[#22D3EE] transition-colors"
  >
                    Show All Domains
                  </button>}
              </div>
          </motion.div>
        </div>
      </div>
    </div>;
}
export {
  InteractiveTechOrbit
};
