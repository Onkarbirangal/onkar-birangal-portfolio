import { MotionProvider, useMotion } from "./MotionProvider";
import { PageTransition } from "./PageTransition";
import { ScrollReveal, StaggerGroup, StaggerItem, CinematicSection } from "./ScrollReveal";
import { SectionReveal } from "./SectionReveal";
import { TextReveal } from "./TextReveal";
import {
  SplitTextReveal,
  CharacterReveal,
  WordReveal,
  GradientText,
  TypewriterText,
  BlurReveal,
  LineReveal,
  ScrambleText,
  TextMarquee
} from "./SplitText";
import { MagneticButton } from "./MagneticButton";
import {
  GlowButton,
  GradientButton,
  OutlineButton,
  AnimatedArrowButton,
  DownloadButton
} from "./PremiumButtons";
import { TiltCard } from "./TiltCard";
import { AnimatedCard } from "./AnimatedCard";
import { AnimatedCounter } from "./AnimatedCounter";
import { ParallaxImage } from "./ParallaxImage";
import { SpotlightEffect } from "./SpotlightEffect";
import { ParticleBackground } from "./ParticleBackground";
import { GradientBackground } from "./GradientBackground";
import { FloatingElements } from "./FloatingElements";
import { MotionSettings } from "./MotionSettings";
import { MorphingShape } from "./MorphingShape";
import { SvgTimeline } from "./SvgTimeline";
import { SmoothScrollProvider, smoothScrollTo } from "./SmoothScrollProvider";
import { SmoothScroll } from "./SmoothScroll";
import { InteractiveCursor } from "./InteractiveCursor";
import { CustomCursor } from "./CustomCursor";
import { CinematicPageLoader } from "./CinematicPageLoader";
import { CinematicWaveBackdrop } from "./CinematicWaveBackdrop";
import { SectionChapterRail } from "./SectionChapterRail";
import { InteractiveTechOrbit } from "./InteractiveTechOrbit";
import { HorizontalProjectShowcase } from "./HorizontalProjectShowcase";
import { playUiSound, getSoundCueSpec, SOUND_CUE_SPECS } from "./soundEngine";
import {
  ScrollProgressBar,
  FloatingBackToTop,
  SectionDivider,
  SectionBackdropAccent,
  EditorialMarqueeRibbon,
  CopyFeedbackButton,
  CelebrationSparkBurst
} from "./GlobalChrome";
export * from "./motionConfig";
export * from "../../config/animationConfig";
export {
  AnimatedArrowButton,
  AnimatedCard,
  AnimatedCounter,
  BlurReveal,
  CelebrationSparkBurst,
  CharacterReveal,
  CinematicPageLoader,
  CinematicSection,
  CinematicWaveBackdrop,
  CopyFeedbackButton,
  CustomCursor,
  DownloadButton,
  EditorialMarqueeRibbon,
  FloatingBackToTop,
  FloatingElements,
  GlowButton,
  GradientBackground,
  GradientButton,
  GradientText,
  HorizontalProjectShowcase,
  InteractiveCursor,
  InteractiveTechOrbit,
  LineReveal,
  MagneticButton,
  MorphingShape,
  MotionProvider,
  MotionSettings,
  OutlineButton,
  PageTransition,
  ParallaxImage,
  ParticleBackground,
  SOUND_CUE_SPECS,
  ScrambleText,
  ScrollProgressBar,
  ScrollReveal,
  SectionBackdropAccent,
  SectionChapterRail,
  SectionDivider,
  SectionReveal,
  SmoothScroll,
  SmoothScrollProvider,
  SplitTextReveal,
  SpotlightEffect,
  StaggerGroup,
  StaggerItem,
  SvgTimeline,
  TextMarquee,
  TextReveal,
  TiltCard,
  TypewriterText,
  WordReveal,
  getSoundCueSpec,
  playUiSound,
  smoothScrollTo,
  useMotion
};
