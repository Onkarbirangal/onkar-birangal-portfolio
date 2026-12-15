import { useEffect, useState } from "react";
import { useMotion } from "./MotionProvider";

export function GradientBackground({ className = "", showGrid = true }) {
  const { animationsEnabled } = useMotion();
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const animate = animationsEnabled && !tabHidden;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div
        className={`absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-[#8B5CF6]/16 dark:bg-[#8B5CF6]/18 blur-3xl ${
          animate ? "animate-aurora-drift" : ""
        }`}
      />
      <div
        className={`absolute top-1/3 -right-24 w-[26rem] h-[26rem] rounded-full bg-[#06B6D4]/14 dark:bg-[#22D3EE]/14 blur-3xl ${
          animate ? "animate-aurora-drift-reverse" : ""
        }`}
      />
      {showGrid && (
        <div
          className="absolute inset-0 opacity-[0.045] dark:opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "48px 48px"
          }}
        />
      )}
    </div>
  );
}

export default GradientBackground;
