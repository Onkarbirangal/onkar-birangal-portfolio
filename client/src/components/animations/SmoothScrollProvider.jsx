import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./MotionProvider";
gsap.registerPlugin(ScrollTrigger);
function smoothScrollTo(target, offset = -68) {
  if (typeof window === "undefined") return;
  const lenis = window.__obLenis;
  const reduced = document.documentElement.dataset.reducedMotion === "true";
  if (typeof target === "number") {
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.02 });
    } else {
      window.scrollTo({ top: target, behavior: reduced ? "auto" : "smooth" });
    }
    return;
  }
  const el = target.startsWith("#") ? document.getElementById(target.slice(1)) : document.getElementById(target) || document.querySelector(target);
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset, duration: 1.02 });
  } else {
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }
}
function SmoothScrollProvider() {
  const { smoothScrollEnabled } = useMotion();
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  const shouldEnable = smoothScrollEnabled && !isAdmin;
  useEffect(() => {
    if (!shouldEnable) {
      document.documentElement.classList.remove("lenis", "lenis-smooth");
      window.__obLenis = null;
      return;
    }
    const lenis = new Lenis({
      duration: 1.06,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5
    });
    window.__obLenis = lenis;
    document.documentElement.classList.add("lenis", "lenis-smooth");
    const onLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", onLenisScroll);
    const onTick = (time) => {
      lenis.raf(time * 1e3);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);
    return () => {
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(onTick);
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
      window.__obLenis = null;
      document.documentElement.classList.remove("lenis", "lenis-smooth");
    };
  }, [shouldEnable]);
  return null;
}
export {
  SmoothScrollProvider,
  smoothScrollTo
};
