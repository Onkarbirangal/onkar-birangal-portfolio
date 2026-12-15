import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./MotionProvider";
import { MOTION_EASE, scaleMotionDuration, VIEWPORT_ONCE } from "./motionConfig";
gsap.registerPlugin(ScrollTrigger);
function ParallaxImage({
  children,
  className = "",
  delay = 0,
  parallax = true,
  parallaxOffset = 18
}) {
  const { animationsEnabled, capabilities, motionIntensity } = useMotion();
  const containerRef = useRef(null);
  const parallaxInnerRef = useRef(null);
  useEffect(() => {
    const container = containerRef.current;
    const inner = parallaxInnerRef.current;
    if (!container || !inner || !parallax || !animationsEnabled || !capabilities.allowParallax) {
      return;
    }
    const travel = Math.min(26, Math.max(8, parallaxOffset));
    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { y: -travel, scale: 1.07 },
        {
          y: travel,
          scale: 1.07,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.45
          }
        }
      );
    }, container);
    return () => ctx.revert();
  }, [animationsEnabled, capabilities.allowParallax, parallax, parallaxOffset]);
  if (!animationsEnabled) {
    return <div className={`overflow-hidden ${className}`}>{children}</div>;
  }
  return <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <motion.div
    initial={{ opacity: 0, clipPath: "inset(7% 0% 7% 0% round 12px)" }}
    whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 12px)" }}
    viewport={VIEWPORT_ONCE}
    transition={{
      duration: scaleMotionDuration("cinematic", motionIntensity),
      delay,
      ease: MOTION_EASE.cinematic
    }}
    className="w-full h-full"
  >
        <div ref={parallaxInnerRef} className="w-full h-full will-change-transform">
          {children}
        </div>
      </motion.div>
    </div>;
}
export {
  ParallaxImage
};
