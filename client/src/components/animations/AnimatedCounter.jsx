import { useEffect, useRef, useState } from "react";
import { useMotion } from "./MotionProvider";
function AnimatedCounter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = ""
}) {
  const { animationsEnabled, intensityMetrics } = useMotion();
  const [display, setDisplay] = useState(value);
  const elRef = useRef(null);
  const animatedRef = useRef(false);
  useEffect(() => {
    if (!animationsEnabled) {
      setDisplay(value);
      return;
    }
    const el = elRef.current;
    if (!el) return;
    let rafId = 0;
    const run = () => {
      if (animatedRef.current) {
        setDisplay(value);
        return;
      }
      animatedRef.current = true;
      const startTime = performance.now();
      const durationMs = Math.round(780 * intensityMetrics.durationScale);
      const tick = (now) => {
        const progress = Math.min(1, (now - startTime) / Math.max(220, durationMs));
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(value * eased);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [animationsEnabled, intensityMetrics.durationScale, value]);
  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString();
  return <span ref={elRef} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>;
}
export {
  AnimatedCounter
};
