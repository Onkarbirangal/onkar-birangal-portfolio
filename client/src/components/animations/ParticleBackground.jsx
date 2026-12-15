import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { useMotion } from "./MotionProvider";
import { useTheme } from "../../context/ThemeContext";
import { MOTION_EASE } from "./motionConfig";
const MATRIX_GLYPHS = ["def", "=>", "{}", "01", "\u03BB", "<>", "py", "api", "[]", "fn", "ai", "::"];
function InteractiveParticleCanvas({ preset }) {
  const { capabilities, particlesEnabled, autoCycleWorlds, motionIntensity, intensityMetrics } = useMotion();
  const { theme } = useTheme();
  const canvasRef = useRef(null);
  const speedMultiplier = intensityMetrics.speedMultiplier;
  const densityScale = intensityMetrics.particleDensityScale;
  useEffect(() => {
    if (!particlesEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let rafId = 0;
    let lastDraw = 0;
    const pointer = { x: width * 0.5, y: height * 0.4, active: false };
    const isMobile = capabilities.tier === "mobile";
    const isDesktop = capabilities.tier === "desktop";
    const violetRgb = theme === "dark" ? "139, 92, 246" : "124, 58, 237";
    const cyanRgb = theme === "dark" ? "34, 211, 238" : "6, 182, 212";
    const starWhiteRgb = theme === "dark" ? "226, 232, 240" : "71, 85, 105";
    const stars = [];
    const meteors = [];
    const meshNodes = [];
    const gridPulses = [];
    const clickRings = [];
    const matrixCols = [];
    const plasmaOrbiters = [];
    let waveTime = 0;
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;
    let plasmaCenterX = width * 0.55;
    let plasmaCenterY = height * 0.42;
    const scaleCount = (base) => Math.max(6, Math.round(base * densityScale));
    const seedScene = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars.length = 0;
      meshNodes.length = 0;
      gridPulses.length = 0;
      matrixCols.length = 0;
      plasmaOrbiters.length = 0;
      if (preset === "starfield") {
        const starCount = scaleCount(isMobile ? 36 : isDesktop ? 115 : 70);
        for (let i = 0; i < starCount; i++) {
          stars.push({
            x: (Math.random() - 0.5) * width * 1.4,
            y: (Math.random() - 0.5) * height * 1.4,
            z: Math.random() * 900 + 80,
            size: 0.9 + Math.random() * 1.6,
            tint: i % 5 === 0 ? "cyan" : i % 7 === 0 ? "violet" : "white"
          });
        }
      } else if (preset === "constellation" || preset === "nexus") {
        const baseCount = preset === "nexus" ? isMobile ? 14 : isDesktop ? 38 : 24 : isMobile ? 18 : isDesktop ? 50 : 32;
        const nodeCount = scaleCount(baseCount);
        for (let i = 0; i < nodeCount; i++) {
          meshNodes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * (preset === "nexus" ? 0.5 : 0.4),
            vy: (Math.random() - 0.5) * (preset === "nexus" ? 0.5 : 0.4),
            r: 1.5 + Math.random() * 1.6
          });
        }
      } else if (preset === "aurora") {
        const pulseCount = scaleCount(isMobile ? 4 : 9);
        const gridStep = 56;
        for (let i = 0; i < pulseCount; i++) {
          const axis = i % 2 === 0 ? "h" : "v";
          const maxLanes = Math.max(2, Math.floor((axis === "h" ? height : width) / gridStep));
          gridPulses.push({
            axis,
            lane: Math.floor(Math.random() * maxLanes) * gridStep,
            pos: Math.random() * (axis === "h" ? width : height),
            speed: 1.8 + Math.random() * 2.1,
            len: 78 + Math.random() * 72,
            hue: i % 2 === 0 ? "cyan" : "violet"
          });
        }
      } else if (preset === "matrix") {
        const colSpacing = isMobile ? 48 : 40;
        const count = Math.min(40, scaleCount(Math.max(8, Math.floor(width / colSpacing))));
        for (let i = 0; i < count; i++) {
          matrixCols.push({
            x: (i + 0.5) * (width / count),
            y: Math.random() * height,
            speed: 1.1 + Math.random() * 1.6,
            glyphIndex: Math.floor(Math.random() * MATRIX_GLYPHS.length),
            hue: i % 3 === 0 ? "cyan" : "violet",
            trailLen: 4 + i % 4
          });
        }
      } else if (preset === "plasma") {
        const orbCount = scaleCount(isMobile ? 14 : 30);
        for (let i = 0; i < orbCount; i++) {
          plasmaOrbiters.push({
            angle: Math.PI * 2 * i / orbCount + Math.random() * 0.4,
            radius: 75 + i % 6 * 56 + Math.random() * 22,
            speed: (4e-3 + Math.random() * 6e-3) * (i % 2 === 0 ? 1 : -1),
            size: 1.5 + Math.random() * 1.7,
            hue: i % 2 === 0 ? "cyan" : "violet"
          });
        }
      }
    };
    seedScene();
    const onPointerMove = (e) => {
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerDown = (e) => {
      if ((preset === "nexus" || preset === "constellation" || preset === "aurora" || preset === "plasma") && clickRings.length < 4) {
        clickRings.push({
          x: e.clientX,
          y: e.clientY,
          r: 12,
          maxR: preset === "aurora" ? 160 : 210,
          alpha: preset === "aurora" ? 0.46 : 0.65
        });
      }
    };
    const onScroll = () => {
      const nextY = window.scrollY;
      const delta = Math.abs(nextY - lastScrollY);
      lastScrollY = nextY;
      scrollBoost = Math.min(12, scrollBoost + delta * 0.075);
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    window.addEventListener("resize", seedScene, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave, { passive: true });
    const frameInterval = isMobile ? 42 : 32;
    const render = (now) => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden) return;
      if (now - lastDraw < frameInterval) return;
      lastDraw = now;
      ctx.clearRect(0, 0, width, height);
      scrollBoost *= 0.88;
      if (preset === "nexus") {
        waveTime += (0.015 + scrollBoost * 24e-4) * speedMultiplier;
        const pointerShiftY = pointer.active ? (pointer.y / height - 0.5) * 34 : 0;
        const stepX = isMobile ? 34 : 20;
        const nexusWaves = [
          { baseY: height * 0.34, amp: 30, freq: 32e-4, speed: 0.9, rgb: violetRgb, alpha: 0.26 },
          { baseY: height * 0.68, amp: 26, freq: 38e-4, speed: -0.75, rgb: cyanRgb, alpha: 0.22 }
        ];
        for (let r = 0; r < nexusWaves.length; r++) {
          const rib = nexusWaves[r];
          const phase = waveTime * rib.speed + r * 1.7;
          const lineAlpha = theme === "dark" ? rib.alpha : rib.alpha * 0.68;
          ctx.beginPath();
          for (let x = 0; x <= width + stepX; x += stepX) {
            const y = rib.baseY + pointerShiftY * (0.22 + r * 0.14) + Math.sin(x * rib.freq + phase) * rib.amp + Math.cos(x * rib.freq * 0.5 - phase * 0.7) * (rib.amp * 0.42);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(${rib.rgb}, ${(lineAlpha * 1.35).toFixed(3)})`;
          ctx.lineWidth = 1.35;
          ctx.stroke();
        }
        for (let r = clickRings.length - 1; r >= 0; r--) {
          const ring = clickRings[r];
          ring.r += 5.2 * speedMultiplier;
          ring.alpha *= 0.925;
          if (ring.r > ring.maxR || ring.alpha < 0.025) {
            clickRings.splice(r, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${cyanRgb}, ${ring.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
        const linkDist = isMobile ? 92 : 152;
        for (let i = 0; i < meshNodes.length; i++) {
          const n = meshNodes[i];
          n.x += n.vx * speedMultiplier;
          n.y += n.vy * speedMultiplier;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
          for (const ring of clickRings) {
            const dx = n.x - ring.x;
            const dy = n.y - ring.y;
            const dist = Math.hypot(dx, dy);
            if (Math.abs(dist - ring.r) < 30 && dist > 1) {
              n.x += dx / dist * 1.5;
              n.y += dy / dist * 1.5;
            }
          }
          let nearPointer = false;
          if (pointer.active) {
            const pd = Math.hypot(n.x - pointer.x, n.y - pointer.y);
            if (pd < 190) {
              nearPointer = true;
              const pullAlpha = (1 - pd / 190) * (theme === "dark" ? 0.4 : 0.26);
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.strokeStyle = `rgba(${cyanRgb}, ${pullAlpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
          const nodeRgb = i % 3 === 0 || nearPointer ? cyanRgb : violetRgb;
          ctx.beginPath();
          ctx.arc(n.x, n.y, nearPointer ? n.r * 1.45 : n.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${nodeRgb}, ${nearPointer ? theme === "dark" ? 0.88 : 0.65 : theme === "dark" ? 0.6 : 0.4})`;
          ctx.fill();
          for (let j = i + 1; j < meshNodes.length; j++) {
            const other = meshNodes[j];
            const d = Math.hypot(n.x - other.x, n.y - other.y);
            if (d < linkDist) {
              const alpha = (1 - d / linkDist) * (theme === "dark" ? 0.22 : 0.14);
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(other.x, other.y);
              ctx.strokeStyle = `rgba(${(i + j) % 2 === 0 ? violetRgb : cyanRgb}, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
          }
        }
      } else if (preset === "aurora") {
        const gridStep = 56;
        for (let r = clickRings.length - 1; r >= 0; r--) {
          const ring = clickRings[r];
          ring.r += 4.5 * speedMultiplier;
          ring.alpha *= 0.92;
          if (ring.r > ring.maxR || ring.alpha < 0.025) {
            clickRings.splice(r, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${cyanRgb}, ${ring.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
        for (const p of gridPulses) {
          p.pos += (p.speed + scrollBoost * 0.24) * speedMultiplier;
          const limit = p.axis === "h" ? width + p.len : height + p.len;
          if (p.pos > limit) {
            p.pos = -p.len;
            const maxLanes = Math.max(2, Math.floor((p.axis === "h" ? height : width) / gridStep));
            p.lane = Math.floor(Math.random() * maxLanes) * gridStep;
          }
          const rgb = p.hue === "cyan" ? cyanRgb : violetRgb;
          const alpha = theme === "dark" ? 0.44 : 0.28;
          if (p.axis === "h") {
            const grad = ctx.createLinearGradient(p.pos - p.len, p.lane, p.pos, p.lane);
            grad.addColorStop(0, `rgba(${rgb}, 0)`);
            grad.addColorStop(1, `rgba(${rgb}, ${alpha})`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(p.pos - p.len, p.lane);
            ctx.lineTo(p.pos, p.lane);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p.pos, p.lane, 1.8, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${(alpha * 1.4).toFixed(3)})`;
            ctx.fill();
          } else {
            const grad = ctx.createLinearGradient(p.lane, p.pos - p.len, p.lane, p.pos);
            grad.addColorStop(0, `rgba(${rgb}, 0)`);
            grad.addColorStop(1, `rgba(${rgb}, ${alpha})`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(p.lane, p.pos - p.len);
            ctx.lineTo(p.lane, p.pos);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p.lane, p.pos, 1.8, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${(alpha * 1.4).toFixed(3)})`;
            ctx.fill();
          }
        }
      } else if (preset === "starfield") {
        const cx = width * 0.5;
        const cy = height * 0.5;
        const parallaxX = pointer.active ? (pointer.x - cx) * 0.045 : 0;
        const parallaxY = pointer.active ? (pointer.y - cy) * 0.045 : 0;
        const warpStep = (1.8 + scrollBoost * 1.1) * speedMultiplier;
        for (const s of stars) {
          const prevZ = s.z;
          s.z -= warpStep;
          if (s.z <= 20) {
            s.x = (Math.random() - 0.5) * width * 1.4;
            s.y = (Math.random() - 0.5) * height * 1.4;
            s.z = 920;
            continue;
          }
          const k = 320 / s.z;
          const sx = s.x * k + cx - parallaxX * (1 - s.z / 920);
          const sy = s.y * k + cy - parallaxY * (1 - s.z / 920);
          if (sx < -10 || sx > width + 10 || sy < -10 || sy > height + 10) continue;
          const depthRatio = Math.max(0.12, Math.min(1, 1 - s.z / 920));
          const radius = s.size * (0.45 + depthRatio * 1.1);
          const rgb = s.tint === "cyan" ? cyanRgb : s.tint === "violet" ? violetRgb : starWhiteRgb;
          const starAlpha = depthRatio * (theme === "dark" ? 0.84 : 0.54);
          if (scrollBoost > 1.2 && depthRatio > 0.35) {
            const pk = 320 / prevZ;
            const psx = s.x * pk + cx - parallaxX * (1 - prevZ / 920);
            const psy = s.y * pk + cy - parallaxY * (1 - prevZ / 920);
            ctx.beginPath();
            ctx.moveTo(psx, psy);
            ctx.lineTo(sx, sy);
            ctx.strokeStyle = `rgba(${rgb}, ${(starAlpha * 0.7).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.8, radius * 0.85);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${starAlpha.toFixed(3)})`;
          ctx.fill();
        }
        if (!isMobile && meteors.length < 2 && Math.random() < 0.02) {
          meteors.push({
            x: Math.random() * width * 0.8,
            y: Math.random() * height * 0.35,
            vx: 8 + Math.random() * 4,
            vy: 3 + Math.random() * 2,
            len: 72 + Math.random() * 52,
            alpha: theme === "dark" ? 0.7 : 0.44
          });
        }
        for (let m = meteors.length - 1; m >= 0; m--) {
          const met = meteors[m];
          met.x += met.vx;
          met.y += met.vy;
          met.alpha *= 0.975;
          if (met.x > width + 120 || met.y > height + 120 || met.alpha < 0.04) {
            meteors.splice(m, 1);
            continue;
          }
          const grad = ctx.createLinearGradient(
            met.x,
            met.y,
            met.x - met.len,
            met.y - met.len * 0.42
          );
          grad.addColorStop(0, `rgba(${cyanRgb}, ${met.alpha.toFixed(3)})`);
          grad.addColorStop(1, `rgba(${violetRgb}, 0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(met.x, met.y);
          ctx.lineTo(met.x - met.len, met.y - met.len * 0.42);
          ctx.stroke();
        }
      } else if (preset === "constellation") {
        const linkDist = isMobile ? 92 : 144;
        for (let r = clickRings.length - 1; r >= 0; r--) {
          const ring = clickRings[r];
          ring.r += 5;
          ring.alpha *= 0.93;
          if (ring.r > ring.maxR || ring.alpha < 0.03) {
            clickRings.splice(r, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${cyanRgb}, ${ring.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        for (let i = 0; i < meshNodes.length; i++) {
          const n = meshNodes[i];
          n.x += n.vx * speedMultiplier;
          n.y += n.vy * speedMultiplier;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
          let nearPointer = false;
          if (pointer.active) {
            const pd = Math.hypot(n.x - pointer.x, n.y - pointer.y);
            if (pd < 175) {
              nearPointer = true;
              const pullAlpha = (1 - pd / 175) * (theme === "dark" ? 0.32 : 0.22);
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.strokeStyle = `rgba(${cyanRgb}, ${pullAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.9;
              ctx.stroke();
            }
          }
          ctx.beginPath();
          ctx.arc(n.x, n.y, nearPointer ? n.r * 1.35 : n.r, 0, Math.PI * 2);
          ctx.fillStyle = nearPointer ? `rgba(${cyanRgb}, ${theme === "dark" ? 0.84 : 0.58})` : `rgba(${violetRgb}, ${theme === "dark" ? 0.56 : 0.36})`;
          ctx.fill();
          for (let j = i + 1; j < meshNodes.length; j++) {
            const other = meshNodes[j];
            const d = Math.hypot(n.x - other.x, n.y - other.y);
            if (d < linkDist) {
              const alpha = (1 - d / linkDist) * (theme === "dark" ? 0.25 : 0.15);
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(other.x, other.y);
              ctx.strokeStyle = `rgba(${violetRgb}, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
          }
        }
      } else if (preset === "waves") {
        waveTime += (0.014 + scrollBoost * 24e-4) * speedMultiplier;
        const pointerShiftY = pointer.active ? (pointer.y / height - 0.5) * 40 : 0;
        const pointerShiftX = pointer.active ? (pointer.x / width - 0.5) * 1.3 : 0;
        const ribbons = [
          { baseY: height * 0.28, amp: 32, freq: 38e-4, speed: 1, rgb: violetRgb, alpha: 0.32 },
          { baseY: height * 0.45, amp: 42, freq: 29e-4, speed: -0.75, rgb: cyanRgb, alpha: 0.26 },
          { baseY: height * 0.64, amp: 36, freq: 34e-4, speed: 0.62, rgb: violetRgb, alpha: 0.22 },
          { baseY: height * 0.79, amp: 26, freq: 44e-4, speed: -0.9, rgb: cyanRgb, alpha: 0.2 }
        ];
        const stepX = isMobile ? 30 : 18;
        for (let r = 0; r < ribbons.length; r++) {
          const rib = ribbons[r];
          const phase = waveTime * rib.speed + r * 1.4 + pointerShiftX * (0.4 + r * 0.12);
          const intensity = theme === "dark" ? rib.alpha : rib.alpha * 0.68;
          ctx.beginPath();
          for (let x = 0; x <= width + stepX; x += stepX) {
            const y = rib.baseY + pointerShiftY * (0.25 + r * 0.15) + Math.sin(x * rib.freq + phase) * rib.amp + Math.cos(x * rib.freq * 0.55 - phase * 0.8) * (rib.amp * 0.45);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(${rib.rgb}, ${(intensity * 1.3).toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.lineTo(width + stepX, height + 20);
          ctx.lineTo(0, height + 20);
          ctx.closePath();
          const fillGrad = ctx.createLinearGradient(0, rib.baseY - rib.amp, 0, rib.baseY + 210);
          fillGrad.addColorStop(0, `rgba(${rib.rgb}, ${(intensity * 0.48).toFixed(3)})`);
          fillGrad.addColorStop(1, `rgba(${rib.rgb}, 0)`);
          ctx.fillStyle = fillGrad;
          ctx.fill();
        }
      } else if (preset === "matrix") {
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        const rowGap = 24;
        for (const col of matrixCols) {
          const distToPointer = pointer.active ? Math.abs(col.x - pointer.x) : 999;
          const nearBoost = distToPointer < 150 ? 1 + (1 - distToPointer / 150) * 0.85 : 1;
          col.y += (col.speed + scrollBoost * 0.2) * speedMultiplier * nearBoost;
          if (col.y - col.trailLen * rowGap > height + 30) {
            col.y = -20;
            col.glyphIndex = (col.glyphIndex + 3) % MATRIX_GLYPHS.length;
          }
          for (let t = 0; t < col.trailLen; t++) {
            const gy = col.y - t * rowGap;
            if (gy < -20 || gy > height + 20) continue;
            const fade = (1 - t / col.trailLen) * (theme === "dark" ? 0.4 : 0.26);
            const highlight = t === 0 && distToPointer < 150;
            const rgb = highlight || col.hue === "cyan" ? cyanRgb : violetRgb;
            const alpha = highlight ? Math.min(0.8, fade * 1.85) : fade;
            const glyph = MATRIX_GLYPHS[(col.glyphIndex + t) % MATRIX_GLYPHS.length];
            ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.fillText(glyph, col.x, gy);
          }
        }
      } else if (preset === "plasma") {
        waveTime += (0.015 + scrollBoost * 2e-3) * speedMultiplier;
        const targetX = pointer.active ? width * 0.5 + (pointer.x - width * 0.5) * 0.35 : width * 0.55;
        const targetY = pointer.active ? height * 0.45 + (pointer.y - height * 0.45) * 0.35 : height * 0.42;
        plasmaCenterX += (targetX - plasmaCenterX) * 0.05;
        plasmaCenterY += (targetY - plasmaCenterY) * 0.05;
        for (let r = 0; r < 4; r++) {
          const pulse = Math.sin(waveTime * 1.4 + r * 1.3) * 16;
          const radius = 105 + r * 86 + pulse;
          const alpha = (theme === "dark" ? 0.19 : 0.13) * (1 - r * 0.16);
          const rgb = r % 2 === 0 ? violetRgb : cyanRgb;
          ctx.beginPath();
          ctx.arc(plasmaCenterX, plasmaCenterY, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        for (const orb of plasmaOrbiters) {
          orb.angle += orb.speed * speedMultiplier * (1 + scrollBoost * 0.12);
          const wobble = Math.sin(waveTime * 2 + orb.radius * 0.03) * 13;
          const ox = plasmaCenterX + Math.cos(orb.angle) * (orb.radius + wobble);
          const oy = plasmaCenterY + Math.sin(orb.angle) * (orb.radius * 0.72 + wobble * 0.6);
          const rgb = orb.hue === "cyan" ? cyanRgb : violetRgb;
          const alpha = theme === "dark" ? 0.65 : 0.42;
          ctx.beginPath();
          ctx.arc(ox, oy, orb.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }
    };
    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", seedScene);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [capabilities.tier, densityScale, particlesEnabled, preset, speedMultiplier, theme]);
  if (!particlesEnabled) return null;
  return <motion.div
    key={preset}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.5, ease: MOTION_EASE.smooth }}
    className="fixed inset-0 pointer-events-none"
  >
      <canvas
    ref={canvasRef}
    data-testid="ambient-bg-canvas"
    data-bg-preset={preset}
    data-auto-cycle={String(autoCycleWorlds)}
    data-motion-intensity={motionIntensity}
    className="fixed inset-0 pointer-events-none"
  />
    </motion.div>;
}
function ParticleBackground() {
  const { particlesEnabled, backgroundPreset, capabilities } = useMotion();
  const haloRef = useRef(null);
  const allowPointerHalo = particlesEnabled && capabilities.mode === "full";
  useEffect(() => {
    if (!allowPointerHalo) return;
    const halo = haloRef.current;
    if (!halo) return;
    let rafId = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    const tick = () => {
      rafId = 0;
      if (document.hidden) return;
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      halo.style.transform = `translate3d(${currentX - 280}px, ${currentY - 280}px, 0)`;
      if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    const onPointerMove = (e) => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
      halo.style.opacity = "1";
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };
    const onPointerLeave = () => {
      halo.style.opacity = "0";
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [allowPointerHalo]);
  return <div
    aria-hidden="true"
    data-testid="particle-background"
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
  >
      {
    /* Liquid Gradient Mesh Wash */
  }
      <div className="absolute inset-0 bg-gradient-mesh opacity-90 dark:opacity-100" />

      {
    /* Subtle Architectural Grid */
  }
      <div
    className={`absolute inset-0 bg-architectural-grid transition-opacity duration-500 ${backgroundPreset === "aurora" ? "opacity-80 dark:opacity-75" : backgroundPreset === "nexus" ? "opacity-45 dark:opacity-45" : "opacity-25 dark:opacity-30"}`}
  />

      {
    /* Ambient Drifting Aurora Orbs */
  }
      <div
    className={`absolute -top-44 -left-32 w-[540px] h-[540px] rounded-full opacity-40 dark:opacity-50 ${particlesEnabled ? "animate-aurora-drift" : ""}`}
    style={{
      background: "radial-gradient(circle, rgba(139, 92, 246, 0.24) 0%, rgba(139, 92, 246, 0.05) 48%, transparent 72%)"
    }}
  />
      <div
    className={`absolute top-[22%] -right-40 w-[520px] h-[520px] rounded-full opacity-35 dark:opacity-45 ${particlesEnabled ? "animate-aurora-drift-reverse" : ""}`}
    style={{
      background: "radial-gradient(circle, rgba(6, 182, 212, 0.22) 0%, rgba(34, 211, 238, 0.05) 48%, transparent 72%)"
    }}
  />
      <div
    className="absolute -bottom-48 left-1/3 w-[480px] h-[480px] rounded-full opacity-25 dark:opacity-35"
    style={{
      background: "radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, transparent 72%)"
    }}
  />

      {
    /* Floating Geometric SVG Wireframes (Desktop Only) */
  }
      {particlesEnabled && capabilities.tier === "desktop" && <>
          <svg
    viewBox="0 0 120 120"
    className="hidden lg:block absolute top-[18%] right-[9%] w-24 h-24 text-[#8B5CF6]/20 dark:text-[#22D3EE]/18 animate-geo-orbit"
    fill="none"
  >
            <polygon
    points="60,8 106,34 106,86 60,112 14,86 14,34"
    stroke="currentColor"
    strokeWidth="1.2"
  />
            <polygon
    points="60,26 90,43 90,77 60,94 30,77 30,43"
    stroke="currentColor"
    strokeWidth="0.9"
    strokeDasharray="4 4"
  />
          </svg>
          <svg
    viewBox="0 0 100 100"
    className="hidden lg:block absolute bottom-[22%] left-[6%] w-20 h-20 text-[#22D3EE]/20 dark:text-[#8B5CF6]/20 animate-geo-orbit"
    style={{ animationDirection: "reverse", animationDuration: "34s" }}
    fill="none"
  >
            <rect
    x="22"
    y="22"
    width="56"
    height="56"
    rx="6"
    transform="rotate(45 50 50)"
    stroke="currentColor"
    strokeWidth="1.1"
  />
            <circle cx="50" cy="50" r="14" stroke="currentColor" strokeWidth="0.9" />
          </svg>
        </>}

      {
    /* Subtle Noise Grain Texture */
  }
      <div
    className="absolute inset-0 opacity-[0.028] dark:opacity-[0.045]"
    style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`
    }}
  />

      {
    /* Interactive HTML5 Particle Network & Live Canvas Worlds */
  }
      <InteractiveParticleCanvas preset={backgroundPreset} />

      {
    /* Desktop Pointer Ambient Spotlight Halo */
  }
      {allowPointerHalo && <div
    ref={haloRef}
    className="fixed top-0 left-0 w-[560px] h-[560px] rounded-full opacity-0 transition-opacity duration-500"
    style={{
      background: "radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, rgba(34, 211, 238, 0.05) 38%, transparent 68%)"
    }}
  />}
    </div>;
}
export {
  ParticleBackground
};
