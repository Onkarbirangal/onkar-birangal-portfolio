import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./MotionProvider";
import { ANIMATION_DURATIONS, ANIMATION_EASINGS } from "../../config/animationConfig";

gsap.registerPlugin(ScrollTrigger);

export function SectionReveal({
  children,
  className = "",
  y = 22,
  duration = ANIMATION_DURATIONS.cinematic,
  staggerSelector
}) {
  const { animationsEnabled, capabilities } = useMotion();
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !animationsEnabled) return;

    const effectiveY = capabilities.allowParallax ? y : Math.min(y, 12);
    const ctx = gsap.context(() => {
      if (staggerSelector) {
        const targets = el.querySelectorAll(staggerSelector);
        if (targets.length > 0) {
          gsap.fromTo(
            targets,
            { opacity: 0, y: effectiveY },
            {
              opacity: 1,
              y: 0,
              duration,
              stagger: 0.065,
              ease: ANIMATION_EASINGS.gsapCinematic,
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true
              }
            }
          );
          return;
        }
      }

      gsap.fromTo(
        el,
        { opacity: 0, y: effectiveY },
        {
          opacity: 1,
          y: 0,
          duration,
          ease: ANIMATION_EASINGS.gsapCinematic,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true
          }
        }
      );
    }, el);

    return () => ctx.revert();
  }, [animationsEnabled, capabilities.allowParallax, duration, staggerSelector, y]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export default SectionReveal;
