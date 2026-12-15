import { useEffect, useState } from "react";
import { useMotion } from "./MotionProvider";

/**
 * Lightweight 3-layer V6 Cinematic Wave Backdrop
 * Uses pure GPU-composited CSS + SVG paths (zero extra WebGL contexts)
 * so 8 GB RAM / integrated-graphics machines and mobile devices run smoothly.
 */
export function CinematicWaveBackdrop({ className = "" }) {
  const { animationsEnabled, capabilities } = useMotion();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const active = animationsEnabled && !hidden;
  const isDesktop = capabilities.tier === "desktop";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Layer 1: Deep V6 gradient wash (#070A13 -> #0D1425) with violet, cyan & blue ambient illumination */}
      <div
        className={`absolute inset-0 bg-gradient-mesh opacity-95 ${
          active ? "animate-aurora-drift" : ""
        }`}
      />
      <div
        className="absolute inset-0 dark:opacity-100 opacity-35"
        style={{
          background:
            "radial-gradient(ellipse 68% 52% at 22% 18%, rgba(139, 92, 246, 0.17) 0%, transparent 65%), radial-gradient(ellipse 58% 48% at 84% 24%, rgba(6, 182, 212, 0.14) 0%, transparent 62%), radial-gradient(ellipse 50% 45% at 56% 92%, rgba(59, 130, 246, 0.12) 0%, transparent 66%)",
        }}
      />

      {/* Layer 2: Flowing translucent SVG wave surfaces (desktop & tablet; simplified on mobile) */}
      <div className="absolute inset-x-0 bottom-0 h-[56%] overflow-hidden opacity-55 dark:opacity-75">
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className={`absolute bottom-0 left-0 w-[135%] h-full ${
            active ? "animate-wave-drift" : ""
          }`}
        >
          <defs>
            <linearGradient id="v6-wave-purple" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.18" />
              <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.18" />
            </linearGradient>
          </defs>
          <path
            fill="url(#v6-wave-purple)"
            d="M0,192L60,181.3C120,171,240,149,360,154.7C480,160,600,192,720,197.3C840,203,960,181,1080,165.3C1200,149,1320,139,1380,133.3L1440,128L1440,320L0,320Z"
          />
        </svg>

        {isDesktop && (
          <svg
            viewBox="0 0 1440 320"
            preserveAspectRatio="none"
            className={`absolute bottom-0 left-[-15%] w-[135%] h-[82%] ${
              active ? "animate-wave-drift-slow" : ""
            }`}
          >
            <defs>
              <linearGradient id="v6-wave-cyan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.14" />
                <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.14" />
              </linearGradient>
            </defs>
            <path
              fill="url(#v6-wave-cyan)"
              d="M0,224L80,213.3C160,203,320,181,480,186.7C640,192,800,224,960,229.3C1120,235,1280,213,1360,202.7L1440,192L1440,320L0,320Z"
            />
          </svg>
        )}
      </div>

      {/* Layer 3: Subtle architectural grid & soft horizon light line */}
      <div className="absolute inset-0 bg-architectural-grid opacity-55 dark:opacity-75" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/45 to-transparent" />
    </div>
  );
}

export default CinematicWaveBackdrop;
