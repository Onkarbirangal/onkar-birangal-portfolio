import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useMotion } from "./MotionProvider";
import { clampTiltAngles, computeSpecularGlare } from "./motionConfig";
function TiltCard({
  children,
  className = "",
  enableTilt = true,
  accentBorder = false,
  cursorType
}) {
  const { animationsEnabled, capabilities, intensityMetrics } = useMotion();
  const cardRef = useRef(null);
  const spotlightRef = useRef(null);
  const glareRef = useRef(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springRotateX = useSpring(rotateX, { stiffness: 260, damping: 24 });
  const springRotateY = useSpring(rotateY, { stiffness: 260, damping: 24 });
  const allowSpotlight = animationsEnabled && capabilities.mode === "full";
  const allowTilt = allowSpotlight && enableTilt;
  const handleMouseMove = (e) => {
    if (!allowSpotlight || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "1";
      spotlightRef.current.style.background = `radial-gradient(360px circle at ${x}px ${y}px, rgba(139, 92, 246, 0.16), rgba(6, 182, 212, 0.09) 42%, transparent 72%)`;
    }
    if (allowTilt) {
      const normX = x / rect.width - 0.5;
      const normY = y / rect.height - 0.5;
      const { rotateX: rx, rotateY: ry } = clampTiltAngles(
        normX,
        normY,
        4.6 * intensityMetrics.tiltMultiplier
      );
      rotateX.set(rx);
      rotateY.set(ry);
      if (glareRef.current) {
        const glare = computeSpecularGlare(normX, normY);
        glareRef.current.style.opacity = String(glare.opacity);
        glareRef.current.style.background = `radial-gradient(280px circle at ${glare.glareX}% ${glare.glareY}%, rgba(255,255,255,0.28), rgba(139,92,246,0.16) 34%, rgba(34,211,238,0.14) 58%, transparent 78%), linear-gradient(${glare.angleDeg}deg, rgba(255,255,255,0) 18%, rgba(196,181,253,0.28) 44%, rgba(255,255,255,0.42) 50%, rgba(34,211,238,0.26) 56%, rgba(255,255,255,0) 82%)`;
      }
    }
  };
  const handleMouseLeave = () => {
    if (spotlightRef.current) spotlightRef.current.style.opacity = "0";
    if (glareRef.current) glareRef.current.style.opacity = "0";
    rotateX.set(0);
    rotateY.set(0);
  };
  return <motion.div
    ref={cardRef}
    data-cursor={cursorType}
    onMouseMove={allowSpotlight ? handleMouseMove : void 0}
    onMouseLeave={allowSpotlight ? handleMouseLeave : void 0}
    style={allowTilt ? {
      rotateX: springRotateX,
      rotateY: springRotateY,
      transformPerspective: 980,
      transformStyle: "preserve-3d"
    } : void 0}
    className={`relative ${className}`}
  >
      {accentBorder && animationsEnabled && <div
    aria-hidden="true"
    className="pointer-events-none absolute -inset-[1px] rounded-[inherit] overflow-hidden opacity-45 hover:opacity-100 transition-opacity duration-300"
    style={{
      padding: "1px",
      WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
      WebkitMaskComposite: "xor",
      maskComposite: "exclude"
    }}
  >
          <div className="absolute -inset-[120%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(139,92,246,0.72)_60deg,rgba(34,211,238,0.82)_120deg,transparent_180deg,transparent_360deg)] animate-border-beam" />
        </div>}

      {allowSpotlight && <div
    ref={spotlightRef}
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 z-[1]"
  />}

      {allowTilt && <div
    ref={glareRef}
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-250 z-[2] mix-blend-overlay"
  />}

      <div className="relative z-10 h-full">{children}</div>
    </motion.div>;
}
export {
  TiltCard
};
