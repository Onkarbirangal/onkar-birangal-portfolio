import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./MotionProvider";
import {
  computeRevealInitial,
  GSAP_EASE,
  MOTION_EASE,
  scaleMotionDuration,
  staggerContainer,
  staggerItem,
  VIEWPORT_ONCE
} from "./motionConfig";
gsap.registerPlugin(ScrollTrigger);
function ScrollReveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
  distance = 20
}) {
  const { animationsEnabled, motionIntensity } = useMotion();
  if (!animationsEnabled) {
    return <div className={className}>{children}</div>;
  }
  const initial = computeRevealInitial(direction, distance);
  const duration = scaleMotionDuration("standard", motionIntensity);
  return <motion.div
    initial={{ opacity: 0, x: initial.x, y: initial.y, scale: initial.scale }}
    whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
    viewport={VIEWPORT_ONCE}
    transition={{ duration, delay, ease: MOTION_EASE.cinematic }}
    className={className}
  >
      {children}
    </motion.div>;
}
function StaggerGroup({
  children,
  className = ""
}) {
  const { animationsEnabled } = useMotion();
  if (!animationsEnabled) {
    return <div className={className}>{children}</div>;
  }
  return <motion.div
    variants={staggerContainer}
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    className={className}
  >
      {children}
    </motion.div>;
}
function StaggerItem({
  children,
  className = ""
}) {
  const { animationsEnabled } = useMotion();
  if (!animationsEnabled) {
    return <div className={className}>{children}</div>;
  }
  return <motion.div variants={staggerItem} className={className}>
      {children}
    </motion.div>;
}
function CinematicSection({
  children,
  className = ""
}) {
  const { animationsEnabled, capabilities, motionIntensity } = useMotion();
  const wrapperRef = useRef(null);
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || !animationsEnabled || !capabilities.allowParallax) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 18 },
        {
          y: 0,
          duration: scaleMotionDuration("cinematic", motionIntensity),
          ease: GSAP_EASE.cinematic,
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true
          }
        }
      );
    }, el);
    return () => ctx.revert();
  }, [animationsEnabled, capabilities.allowParallax, motionIntensity]);
  return <div ref={wrapperRef} className={className}>
      {children}
    </div>;
}
export {
  CinematicSection,
  ScrollReveal,
  StaggerGroup,
  StaggerItem
};
