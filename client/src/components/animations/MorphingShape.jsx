import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useMotion } from "./MotionProvider";
import { MORPH_SHAPE_PATHS, getMorphShapePath } from "./motionConfig";
function MorphingShape({
  variant = "violet",
  size = 360,
  className = ""
}) {
  const { animationsEnabled, capabilities, intensityMetrics } = useMotion();
  const containerRef = useRef(null);
  const [inView, setInView] = useState(true);
  const [step, setStep] = useState(0);
  const allowMorph = animationsEnabled && capabilities.mode !== "reduced";
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!allowMorph || !inView) return;
    const intervalMs = Math.round(4200 / Math.max(0.5, intensityMetrics.speedMultiplier));
    const id = window.setInterval(() => {
      setStep((prev) => (prev + 1) % MORPH_SHAPE_PATHS.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [allowMorph, inView, intensityMetrics.speedMultiplier]);
  const currentPath = getMorphShapePath(allowMorph ? step : 0);
  const gradId = `v8-morph-grad-${variant}`;
  const stopA = variant === "cyan" ? "#22D3EE" : "#8B5CF6";
  const stopB = variant === "violet" ? "#6366F1" : "#06B6D4";
  return <div
    ref={containerRef}
    aria-hidden="true"
    data-testid="morphing-shape"
    className={`pointer-events-none select-none ${className}`}
    style={{ width: size, height: size }}
  >
      <svg
    viewBox="0 0 200 200"
    className="w-full h-full overflow-visible"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
        <defs>
          <linearGradient id={gradId} x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={stopA} stopOpacity="0.28" />
            <stop offset="100%" stopColor={stopB} stopOpacity="0.14" />
          </linearGradient>
        </defs>
        <motion.path
    d={currentPath}
    fill={`url(#${gradId})`}
    stroke={stopA}
    strokeOpacity="0.22"
    strokeWidth="1"
    animate={allowMorph ? {
      d: currentPath,
      rotate: step * 18,
      scale: step % 2 === 0 ? 1 : 1.05
    } : { d: getMorphShapePath(0), rotate: 0, scale: 1 }}
    transition={{
      duration: 3.4 / Math.max(0.6, intensityMetrics.speedMultiplier),
      ease: "easeInOut"
    }}
    style={{ transformOrigin: "100px 100px" }}
  />
      </svg>
    </div>;
}
export {
  MorphingShape
};
