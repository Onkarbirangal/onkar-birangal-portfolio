import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useMotion } from "./MotionProvider";
import { useTheme } from "../../context/ThemeContext";
import { computeCursorVelocityStretch } from "./motionConfig";
function InteractiveCursor() {
  const { cursorEnabled, cursorStyle, intensityMetrics } = useMotion();
  const { theme } = useTheme();
  const speedScale = intensityMetrics.speedMultiplier;
  const location = useLocation();
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const canvasRef = useRef(null);
  const rippleLayerRef = useRef(null);
  const variantRef = useRef("default");
  const [variant, setVariant] = useState("default");
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const isAdminRoute = location.pathname.startsWith("/admin");
  const active = cursorEnabled && !isAdminRoute;
  useEffect(() => {
    variantRef.current = "default";
    setVariant("default");
    setPressed(false);
  }, [location.pathname]);
  useEffect(() => {
    if (!active) return;
    const ring = ringRef.current;
    const dot = dotRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;
    if (!ring || !dot || !canvas || !ctx) return;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    let targetX = -120;
    let targetY = -120;
    let currentX = -120;
    let currentY = -120;
    let prevX = -120;
    let prevY = -120;
    let rafId = 0;
    let isShown = false;
    const trail = [];
    const sparks = [];
    const waves = [];
    const violetRgb = theme === "dark" ? "167, 139, 250" : "124, 58, 237";
    const cyanRgb = theme === "dark" ? "34, 211, 238" : "6, 182, 212";
    const spawnSparks = (x, y, count, speedScale2 = 1) => {
      for (let i = 0; i < count; i++) {
        if (sparks.length >= 42) break;
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.6;
        const speed = (1.1 + Math.random() * 2.4) * speedScale2;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.026 + Math.random() * 0.02,
          size: 1.4 + Math.random() * 1.8,
          hue: i % 2 === 0 ? "cyan" : "violet"
        });
      }
    };
    const tick = () => {
      rafId = 0;
      if (document.hidden) return;
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      const baseRate = cursorStyle === "reticle" ? 0.28 : cursorStyle === "aura" ? 0.14 : 0.21;
      const followRate = Math.min(0.42, baseRate * (0.8 + speedScale * 0.25));
      currentX += dx * followRate;
      currentY += dy * followRate;
      const vx = currentX - prevX;
      const vy = currentY - prevY;
      prevX = currentX;
      prevY = currentY;
      const allowStretch = (cursorStyle === "orbital" || cursorStyle === "aura") && variantRef.current === "default";
      if (allowStretch) {
        const { scaleX, scaleY, angleDeg } = computeCursorVelocityStretch(vx * 2.4, vy * 2.4);
        ring.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) rotate(${angleDeg}deg) scale(${scaleX}, ${scaleY})`;
      } else {
        ring.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      ctx.clearRect(0, 0, width, height);
      if ((cursorStyle === "orbital" || cursorStyle === "aura") && trail.length > 1) {
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].life -= cursorStyle === "aura" ? 0.055 : 0.075;
          if (trail[i].life <= 0) trail.splice(i, 1);
        }
        if (trail.length > 1) {
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const alpha = Math.max(0, p1.life * (cursorStyle === "aura" ? 0.34 : 0.48));
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = i % 2 === 0 ? `rgba(${cyanRgb}, ${alpha})` : `rgba(${violetRgb}, ${alpha})`;
            ctx.lineWidth = Math.max(
              0.7,
              p1.life * (cursorStyle === "aura" ? 12 : 3.2)
            );
            ctx.stroke();
          }
        }
      } else if (trail.length > 0) {
        trail.length = 0;
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const rgb = s.hue === "cyan" ? cyanRgb : violetRgb;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${(s.life * 0.85).toFixed(3)})`;
        ctx.fill();
        if (cursorStyle === "constellation") {
          for (let j = i - 1; j >= 0; j--) {
            const other = sparks[j];
            const dist = Math.hypot(s.x - other.x, s.y - other.y);
            if (dist < 64) {
              const linkAlpha = (1 - dist / 64) * Math.min(s.life, other.life) * 0.42;
              ctx.beginPath();
              ctx.moveTo(s.x, s.y);
              ctx.lineTo(other.x, other.y);
              ctx.strokeStyle = `rgba(${cyanRgb}, ${linkAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }
      }
      for (let w = waves.length - 1; w >= 0; w--) {
        const wave = waves[w];
        wave.r += (wave.maxR - wave.r) * 0.16 + 1.8;
        wave.alpha *= 0.9;
        if (wave.alpha < 0.03 || wave.r >= wave.maxR) {
          waves.splice(w, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${cyanRgb}, ${wave.alpha.toFixed(3)})`;
        ctx.lineWidth = cursorStyle === "reticle" ? 1.5 : 1.1;
        ctx.stroke();
      }
      const needsMoreFrames = Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35 || trail.length > 0 || sparks.length > 0 || waves.length > 0;
      if (needsMoreFrames) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };
    let moveCounter = 0;
    const onPointerMove = (e) => {
      if (e.pointerType === "touch") {
        if (isShown) {
          isShown = false;
          setVisible(false);
        }
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isShown) {
        currentX = targetX;
        currentY = targetY;
        prevX = targetX;
        prevY = targetY;
        isShown = true;
        setVisible(true);
      }
      moveCounter += 1;
      if (cursorStyle === "orbital" || cursorStyle === "aura") {
        trail.push({ x: targetX, y: targetY, life: 1 });
        if (trail.length > (cursorStyle === "aura" ? 16 : 12)) {
          trail.shift();
        }
      } else if (cursorStyle === "constellation" && moveCounter % 2 === 0) {
        if (sparks.length < 32) {
          sparks.push({
            x: targetX + (Math.random() - 0.5) * 6,
            y: targetY + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 1.15,
            vy: (Math.random() - 0.5) * 1.15 - 0.25,
            life: 1,
            decay: 0.025 + Math.random() * 0.015,
            size: 1.5 + Math.random() * 1.6,
            hue: moveCounter % 4 === 0 ? "violet" : "cyan"
          });
        }
      }
      const target = e.target;
      let nextVariant = "default";
      if (target?.closest('[data-cursor="project"]')) {
        nextVariant = "project";
      } else if (target?.closest('input[type="text"], input[type="email"], input[type="search"], textarea')) {
        nextVariant = "text";
      } else if (target?.closest('a, button, select, [role="tab"], [role="option"], [data-cursor="interactive"]')) {
        nextVariant = "interactive";
      }
      if (nextVariant !== variantRef.current) {
        variantRef.current = nextVariant;
        setVariant(nextVariant);
      }
      schedule();
    };
    const onPointerDown = (e) => {
      if (e.pointerType === "touch") return;
      setPressed(true);
      spawnSparks(
        e.clientX,
        e.clientY,
        cursorStyle === "constellation" ? 12 : 8,
        (cursorStyle === "constellation" ? 1.25 : 0.95) * speedScale
      );
      if (waves.length < 4) {
        waves.push({
          x: e.clientX,
          y: e.clientY,
          r: 6,
          maxR: cursorStyle === "aura" ? 76 : 58,
          alpha: 0.72
        });
      }
      const layer = rippleLayerRef.current;
      if (layer && layer.childElementCount < 5) {
        const ripple = document.createElement("span");
        ripple.className = "cursor-click-ripple";
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        layer.appendChild(ripple);
        window.setTimeout(() => ripple.remove(), 500);
      }
      schedule();
    };
    const onPointerUp = () => {
      setPressed(false);
    };
    const onPointerLeave = () => {
      isShown = false;
      setVisible(false);
      setPressed(false);
    };
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [active, cursorStyle, speedScale, theme]);
  if (!active) return null;
  const isReticle = cursorStyle === "reticle";
  const isAura = cursorStyle === "aura";
  const ringClass = variant === "project" ? pressed ? "w-12 h-12 rounded-full border border-[#22D3EE] bg-[#8B5CF6]/22 backdrop-blur-[2px]" : "w-14 h-14 rounded-full border border-[#22D3EE]/90 bg-[#8B5CF6]/15 backdrop-blur-[2px]" : variant === "text" ? "w-1.5 h-6 rounded-full border-0 bg-[#22D3EE]/70 shadow-[0_0_12px_rgba(34,211,238,0.65)]" : isReticle ? variant === "interactive" ? pressed ? "w-8 h-8 rounded-md border border-[#22D3EE]" : "w-10 h-10 rounded-md border border-[#22D3EE]/85 bg-[#22D3EE]/8" : pressed ? "w-6 h-6 rounded-sm border border-[#8B5CF6]/80" : "w-8 h-8 rounded-sm border border-[#8B5CF6]/55 dark:border-[#22D3EE]/55" : isAura ? variant === "interactive" ? "w-12 h-12 rounded-full border border-[#22D3EE]/50 bg-gradient-to-tr from-[#8B5CF6]/28 to-[#22D3EE]/24 blur-[0.5px]" : "w-10 h-10 rounded-full border border-[#8B5CF6]/35 bg-gradient-to-tr from-[#8B5CF6]/22 to-[#22D3EE]/18" : variant === "interactive" ? pressed ? "w-8 h-8 rounded-full border border-[#22D3EE] bg-[#8B5CF6]/18" : "w-10 h-10 rounded-full border border-[#8B5CF6]/80 bg-[#8B5CF6]/10" : pressed ? "w-5 h-5 rounded-full border border-[#22D3EE]/85 bg-[#8B5CF6]/12" : "w-7 h-7 rounded-full border border-[#8B5CF6]/50 dark:border-[#22D3EE]/50 bg-transparent";
  return <div
    aria-hidden="true"
    data-testid="interactive-cursor"
    data-cursor-style={cursorStyle}
    className="pointer-events-none fixed inset-0 z-[65] hidden lg:block"
  >
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" />
      <div ref={rippleLayerRef} className="fixed inset-0 pointer-events-none" />
      <div
    ref={ringRef}
    className={`fixed top-0 left-0 transition-[width,height,border-color,background-color,border-radius,opacity] duration-150 ease-out flex items-center justify-center ${ringClass}`}
    style={{ opacity: visible ? 1 : 0 }}
  >
        {isReticle && variant !== "project" && variant !== "text" && <span className="absolute inset-0 animate-reticle-spin">
            <span className="absolute -top-0.5 -left-0.5 w-2 h-2 border-t-2 border-l-2 border-[#22D3EE]" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 border-t-2 border-r-2 border-[#8B5CF6]" />
            <span className="absolute -bottom-0.5 -left-0.5 w-2 h-2 border-b-2 border-l-2 border-[#8B5CF6]" />
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 border-b-2 border-r-2 border-[#22D3EE]" />
          </span>}
        {variant === "project" && <span className="font-mono text-[9px] font-semibold tracking-wider uppercase text-[#7C3AED] dark:text-[#22D3EE]">
            View
          </span>}
      </div>
      <div
    ref={dotRef}
    className={`fixed top-0 left-0 rounded-full bg-[#8B5CF6] dark:bg-[#22D3EE] transition-opacity duration-150 ${isReticle ? "w-1 h-1 shadow-[0_0_8px_rgba(34,211,238,0.85)]" : "w-1.5 h-1.5"}`}
    style={{
      opacity: visible && variant !== "project" && variant !== "text" ? 0.92 : 0
    }}
  />
    </div>;
}
export {
  InteractiveCursor
};
