import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useMotion } from "./MotionProvider";
import { MOTION_SPRING } from "./motionConfig";
function MagneticButton({
  children,
  className = "",
  strength = 0.22
}) {
  const { animationsEnabled, capabilities, intensityMetrics, playSound } = useMotion();
  const ref = useRef(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, MOTION_SPRING.magnetic);
  const springY = useSpring(rawY, MOTION_SPRING.magnetic);
  const allowMagnetic = animationsEnabled && capabilities.mode === "full";
  const handleMouseMove = (e) => {
    if (!allowMagnetic || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const scaled = strength * Math.min(1.25, intensityMetrics.tiltMultiplier);
    rawX.set(Math.max(-9, Math.min(9, dx * scaled)));
    rawY.set(Math.max(-7, Math.min(7, dy * scaled)));
  };
  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };
  const handleClickCapture = () => {
    playSound("click");
  };
  if (!allowMagnetic) {
    return <div className={className} onClickCapture={handleClickCapture}>
        {children}
      </div>;
  }
  return <motion.div
    ref={ref}
    style={{ x: springX, y: springY }}
    onMouseMove={handleMouseMove}
    onMouseLeave={handleMouseLeave}
    onClickCapture={handleClickCapture}
    className={className}
  >
      {children}
    </motion.div>;
}
export {
  MagneticButton
};
