import { useRef } from "react";
import { useMotion } from "./MotionProvider";
function SpotlightEffect({
  children,
  className = "",
  radiusPx = 420,
  primaryColor = "rgba(139, 92, 246, 0.14)",
  secondaryColor = "rgba(34, 211, 238, 0.08)",
  as: Tag = "div"
}) {
  const { animationsEnabled, capabilities } = useMotion();
  const overlayRef = useRef(null);
  const active = animationsEnabled && capabilities.mode === "full";
  const handleMouseMove = (e) => {
    if (!active || !overlayRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    overlayRef.current.style.opacity = "1";
    overlayRef.current.style.background = `radial-gradient(${radiusPx}px circle at ${x}px ${y}px, ${primaryColor}, ${secondaryColor} 42%, transparent 72%)`;
  };
  const handleMouseLeave = () => {
    if (overlayRef.current) {
      overlayRef.current.style.opacity = "0";
    }
  };
  return <Tag
    onMouseMove={active ? handleMouseMove : void 0}
    onMouseLeave={active ? handleMouseLeave : void 0}
    className={`relative ${className}`}
  >
      {active && <div
    ref={overlayRef}
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] opacity-0 transition-opacity duration-300"
  />}
      {children}
    </Tag>;
}
export {
  SpotlightEffect
};
