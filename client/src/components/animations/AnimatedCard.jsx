import { motion } from "motion/react";
import { TiltCard } from "./TiltCard";
import { useMotion } from "./MotionProvider";
import { ANIMATION_DURATIONS, ANIMATION_EASINGS, ANIMATION_VIEWPORT } from "../../config/animationConfig";

export function AnimatedCard({
  children,
  className = "",
  delay = 0,
  enableTilt = true,
  gradientBorder = true,
  cursorType,
  maxTilt = 6
}) {
  const { animationsEnabled } = useMotion();

  const inner = (
    <TiltCard
      enableTilt={enableTilt}
      maxTilt={maxTilt}
      cursorType={cursorType}
      className={`group relative rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-[#141C2E]/88 backdrop-blur-md transition-all duration-300 ${
        gradientBorder
          ? "hover:border-[#8B5CF6]/55 dark:hover:border-[#22D3EE]/50 hover:shadow-lg hover:shadow-[#8B5CF6]/10"
          : ""
      } ${className}`}
    >
      {children}
    </TiltCard>
  );

  if (!animationsEnabled) {
    return inner;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={ANIMATION_VIEWPORT}
      transition={{
        duration: ANIMATION_DURATIONS.standard,
        delay,
        ease: ANIMATION_EASINGS.cinematic
      }}
    >
      {inner}
    </motion.div>
  );
}

export default AnimatedCard;
