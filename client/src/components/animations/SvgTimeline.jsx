import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./MotionProvider";
import { GSAP_EASE } from "./motionConfig";
gsap.registerPlugin(ScrollTrigger);
function SvgTimeline({
  children,
  className = "",
  accent = "violet-cyan"
}) {
  const { animationsEnabled } = useMotion();
  const containerRef = useRef(null);
  const progressPathRef = useRef(null);
  const progressOrbRef = useRef(null);
  const gradientId = useId();
  useEffect(() => {
    const container = containerRef.current;
    const pathEl = progressPathRef.current;
    const orbEl = progressOrbRef.current;
    if (!container || !pathEl) return;
    const totalLen = pathEl.getTotalLength ? pathEl.getTotalLength() : 1e3;
    pathEl.style.strokeDasharray = `${totalLen}`;
    if (!animationsEnabled) {
      pathEl.style.strokeDashoffset = "0";
      if (orbEl) orbEl.style.opacity = "0";
      return;
    }
    pathEl.style.strokeDashoffset = `${totalLen}`;
    const ctx = gsap.context(() => {
      gsap.to(pathEl, {
        strokeDashoffset: 0,
        ease: GSAP_EASE.none,
        scrollTrigger: {
          trigger: container,
          start: "top 78%",
          end: "bottom 68%",
          scrub: 0.45,
          onUpdate: (self) => {
            if (orbEl) {
              const pct = Math.max(0, Math.min(100, self.progress * 100));
              orbEl.style.top = `${pct}%`;
              orbEl.style.opacity = self.progress > 0.02 && self.progress < 0.99 ? "1" : "0.45";
            }
          }
        }
      });
      const nodes = container.querySelectorAll("[data-timeline-node]");
      nodes.forEach((node) => {
        gsap.fromTo(
          node,
          { scale: 0.45, opacity: 0.3 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.42,
            ease: "back.out(1.7)",
            scrollTrigger: {
              trigger: node,
              start: "top 84%",
              once: true
            }
          }
        );
      });
    }, container);
    return () => ctx.revert();
  }, [animationsEnabled]);
  const startColor = accent === "cyan-violet" ? "#06B6D4" : "#8B5CF6";
  const endColor = accent === "cyan-violet" ? "#8B5CF6" : "#22D3EE";
  return <div ref={containerRef} className={`relative pl-7 sm:pl-9 ${className}`}>
      {
    /* SVG Timeline Rail Track + Scrubbed Stroke-Drawing Progress Path */
  }
      <div
    aria-hidden="true"
    className="pointer-events-none absolute left-[11px] sm:left-[13px] top-3 bottom-3 w-2 flex justify-center"
  >
        <svg
    viewBox="0 0 4 1000"
    preserveAspectRatio="none"
    className="w-[3px] h-full overflow-visible"
  >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={startColor} />
              <stop offset="55%" stopColor="#6366F1" />
              <stop offset="100%" stopColor={endColor} />
            </linearGradient>
          </defs>
          {
    /* Base architectural track */
  }
          <path
    d="M 2 0 L 2 1000"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    className="text-slate-200 dark:text-white/12"
    fill="none"
  />
          {
    /* Animated SVG stroke-dashoffset draw path */
  }
          <path
    ref={progressPathRef}
    data-testid="svg-timeline-path"
    d="M 2 0 L 2 1000"
    stroke={`url(#${gradientId})`}
    strokeWidth="2.6"
    strokeLinecap="round"
    fill="none"
  />
        </svg>

        {
    /* Scroll-progress indicator orb traveling along drawn SVG path */
  }
        {animationsEnabled && <span
    ref={progressOrbRef}
    className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#22D3EE] shadow-[0_0_12px_rgba(34,211,238,0.85)] transition-opacity duration-200"
    style={{ top: "0%", opacity: 0.45 }}
  />}
      </div>

      {children}
    </div>;
}
export {
  SvgTimeline
};
