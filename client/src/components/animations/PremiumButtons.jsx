import { motion } from "motion/react";
import { ArrowRight, Download, Loader2 } from "lucide-react";
import { MagneticButton } from "./MagneticButton";
import { useMotion } from "./MotionProvider";
import { ANIMATION_EASINGS } from "../../config/animationConfig";

function InteractiveSurface({
  href,
  onClick,
  type = "button",
  disabled = false,
  loading = false,
  target,
  rel,
  ariaLabel,
  className = "",
  children
}) {
  const { animationsEnabled } = useMotion();
  const isDisabled = disabled || loading;
  const hoverMotion = animationsEnabled && !isDisabled ? { y: -1.5, scale: 1.015 } : undefined;
  const tapMotion = animationsEnabled && !isDisabled ? { scale: 0.97 } : undefined;

  if (href && !isDisabled) {
    return (
      <motion.a
        href={href}
        onClick={onClick}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        whileHover={hoverMotion}
        whileTap={tapMotion}
        transition={{ duration: 0.18, ease: ANIMATION_EASINGS.snappy }}
        className={className}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      whileHover={hoverMotion}
      whileTap={tapMotion}
      transition={{ duration: 0.18, ease: ANIMATION_EASINGS.snappy }}
      className={className}
    >
      {children}
    </motion.button>
  );
}

export function GlowButton({ children, className = "", loading = false, ...rest }) {
  return (
    <MagneticButton>
      <InteractiveSurface
        loading={loading}
        className={`group relative overflow-hidden cursor-pointer inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] shadow-md shadow-[#8B5CF6]/25 hover:shadow-xl hover:shadow-[#8B5CF6]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B14] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 whitespace-nowrap ${className}`}
        {...rest}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </InteractiveSurface>
    </MagneticButton>
  );
}

export function GradientButton({ children, className = "", loading = false, ...rest }) {
  return (
    <MagneticButton>
      <InteractiveSurface
        loading={loading}
        className={`group relative overflow-hidden cursor-pointer inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#06B6D4] text-white text-sm font-semibold shadow-md shadow-[#8B5CF6]/25 hover:shadow-xl hover:shadow-[#06B6D4]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 whitespace-nowrap ${className}`}
        {...rest}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </InteractiveSurface>
    </MagneticButton>
  );
}

export function OutlineButton({ children, className = "", loading = false, ...rest }) {
  return (
    <MagneticButton strength={0.12}>
      <InteractiveSurface
        loading={loading}
        className={`cursor-pointer inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-white/15 bg-white/90 dark:bg-[#101625]/90 text-slate-900 dark:text-[#F8FAFC] text-sm font-medium hover:border-[#8B5CF6] dark:hover:border-[#22D3EE]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 whitespace-nowrap ${className}`}
        {...rest}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        <span className="inline-flex items-center gap-2">{children}</span>
      </InteractiveSurface>
    </MagneticButton>
  );
}

export function AnimatedArrowButton({ children, className = "", loading = false, ...rest }) {
  return (
    <GlowButton loading={loading} className={className} {...rest}>
      <span>{children}</span>
      {!loading && (
        <ArrowRight
          className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      )}
    </GlowButton>
  );
}

export function DownloadButton({ children = "Download Resume", className = "", loading = false, ...rest }) {
  return (
    <OutlineButton loading={loading} className={`group ${className}`} {...rest}>
      {!loading && (
        <Download
          className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5"
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </OutlineButton>
  );
}
