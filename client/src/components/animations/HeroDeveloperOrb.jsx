import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useTheme } from "../../context/ThemeContext";
import { useMotion } from "./MotionProvider";
import { decayOrbSpinImpulse } from "./motionConfig";
import { StaticDeveloperOrbFallback } from "./StaticDeveloperOrbFallback";
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
function detectSoftwareWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}
function HeroDeveloperOrb({ className = "" }) {
  const mountRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const { theme } = useTheme();
  const { intensityMetrics, playSound } = useMotion();
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const speedRef = useRef(intensityMetrics.speedMultiplier);
  speedRef.current = intensityMetrics.speedMultiplier;
  const spinBoostRef = useRef(0);
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    let disposed = false;
    let frameId = 0;
    let isVisible = true;
    let renderer = null;
    let pmremTexture = null;
    const geometries = [];
    const materials = [];
    try {
      const isSoftwareGl = detectSoftwareWebGL();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance"
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0, 0);
      const width = Math.max(120, container.clientWidth || 180);
      const height = Math.max(120, container.clientHeight || 180);
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.replaceChildren();
      container.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
      camera.position.set(0, 0.25, 5.4);
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new RoomEnvironment();
      pmremTexture = pmrem.fromScene(envScene, 0.04).texture;
      scene.environment = pmremTexture;
      envScene.dispose();
      pmrem.dispose();
      const hemi = new THREE.HemisphereLight(10875900, 3223169, 0.9);
      scene.add(hemi);
      const keyLight = new THREE.DirectionalLight(16773606, 1.9);
      keyLight.position.set(4, 5, 5);
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(2282478, 1.35);
      rimLight.position.set(-4, -2, 3);
      scene.add(rimLight);
      const coreGroup = new THREE.Group();
      scene.add(coreGroup);
      const coreGeo = new THREE.IcosahedronGeometry(0.86, 0);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 7153881,
        metalness: 0.86,
        roughness: 0.22,
        flatShading: true
      });
      geometries.push(coreGeo);
      materials.push(coreMat);
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreGroup.add(coreMesh);
      const cageBase = new THREE.IcosahedronGeometry(1.16, 1);
      const cageEdges = new THREE.EdgesGeometry(cageBase);
      cageBase.dispose();
      const cageMat = new THREE.LineBasicMaterial({
        color: 10980346,
        transparent: true,
        opacity: 0.48
      });
      geometries.push(cageEdges);
      materials.push(cageMat);
      const cageLines = new THREE.LineSegments(cageEdges, cageMat);
      coreGroup.add(cageLines);
      const ring1Geo = new THREE.TorusGeometry(1.48, 0.024, 12, 64);
      const ring1Mat = new THREE.MeshStandardMaterial({
        color: 2282478,
        metalness: 0.72,
        roughness: 0.24,
        emissive: 561586,
        emissiveIntensity: 0.35
      });
      geometries.push(ring1Geo);
      materials.push(ring1Mat);
      const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
      ring1.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
      coreGroup.add(ring1);
      const ring2Geo = new THREE.TorusGeometry(1.72, 0.015, 10, 64);
      const ring2Mat = new THREE.MeshStandardMaterial({
        color: 8490232,
        metalness: 0.35,
        roughness: 0.58
      });
      geometries.push(ring2Geo);
      materials.push(ring2Mat);
      const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
      ring2.rotation.set(-Math.PI * 0.28, -Math.PI * 0.22, 0.4);
      coreGroup.add(ring2);
      const nodeCount = 12;
      const nodeGeo = new THREE.OctahedronGeometry(0.055, 0);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: 16777215,
        metalness: 0.55,
        roughness: 0.28,
        emissive: 4988309,
        emissiveIntensity: 0.35
      });
      geometries.push(nodeGeo);
      materials.push(nodeMat);
      const satellites = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
      satellites.frustumCulled = false;
      for (let i = 0; i < nodeCount; i++) {
        _color.set(i % 2 === 0 ? 2282478 : 12891645);
        satellites.setColorAt(i, _color);
      }
      if (satellites.instanceColor) satellites.instanceColor.needsUpdate = true;
      coreGroup.add(satellites);
      const prismGeo = new THREE.OctahedronGeometry(0.22, 0);
      const prismMat = new THREE.MeshStandardMaterial({
        color: 3718648,
        metalness: 0.78,
        roughness: 0.18,
        emissive: 165063,
        emissiveIntensity: 0.25,
        flatShading: true
      });
      geometries.push(prismGeo);
      materials.push(prismMat);
      const floatingPrism = new THREE.Mesh(prismGeo, prismMat);
      coreGroup.add(floatingPrism);
      const knotGeo = new THREE.TorusKnotGeometry(0.16, 0.048, 36, 8);
      const knotMat = new THREE.MeshStandardMaterial({
        color: 12891645,
        metalness: 0.45,
        roughness: 0.48
      });
      geometries.push(knotGeo);
      materials.push(knotMat);
      const floatingKnot = new THREE.Mesh(knotGeo, knotMat);
      coreGroup.add(floatingKnot);
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      const pointer = { x: 0, y: 0 };
      const onPointerMove = (e) => {
        if (e.pointerType === "touch") return;
        pointer.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        pointer.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => {
        if (!renderer || disposed) return;
        const w = Math.max(120, container.clientWidth || 180);
        const h = Math.max(120, container.clientHeight || 180);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }) : null;
      resizeObserver?.observe(container);
      const intersectionObserver = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.02 }
      ) : null;
      intersectionObserver?.observe(container);
      const clock = new THREE.Clock();
      let elapsed = 0;
      const afterDraw = (cb) => {
        if (!renderer || disposed) return;
        const gl = renderer.getContext();
        if (typeof gl.fenceSync !== "function") {
          frameId = window.setTimeout(cb, 90);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 85);
          }
        };
        frameId = window.setTimeout(poll, 6);
      };
      const tick = () => {
        if (disposed || !renderer) return;
        const dt = Math.min(clock.getDelta(), 0.08);
        if (!document.hidden && isVisible) {
          spinBoostRef.current = decayOrbSpinImpulse(spinBoostRef.current, dt);
          const effectiveSpeed = speedRef.current + spinBoostRef.current;
          elapsed += dt * effectiveSpeed;
          const targetRotX = pointer.y * 0.34;
          const targetRotY = pointer.x * 0.44;
          coreGroup.rotation.x = THREE.MathUtils.damp(coreGroup.rotation.x, targetRotX, 4.5, dt);
          coreGroup.rotation.y = THREE.MathUtils.damp(coreGroup.rotation.y, targetRotY, 4.5, dt);
          coreMesh.rotation.y = elapsed * 0.46;
          coreMesh.rotation.x = elapsed * 0.26;
          cageLines.rotation.y = -elapsed * 0.24;
          cageLines.rotation.z = elapsed * 0.16;
          ring1.rotation.z = elapsed * 0.38;
          ring2.rotation.z = -elapsed * 0.3;
          ring1Mat.emissiveIntensity = 0.35 + Math.min(0.85, spinBoostRef.current * 0.22);
          for (let i = 0; i < nodeCount; i++) {
            const angle = i / nodeCount * Math.PI * 2 + elapsed * (i % 2 === 0 ? 0.52 : -0.38);
            const radius = i % 2 === 0 ? 1.48 : 1.72;
            const tilt = i % 2 === 0 ? 0.55 : -0.45;
            _dummy.position.set(
              Math.cos(angle) * radius,
              Math.sin(angle) * radius * Math.sin(tilt),
              Math.sin(angle) * radius * Math.cos(tilt)
            );
            _dummy.rotation.set(elapsed + i, elapsed * 0.7, 0);
            const s = 0.85 + 0.22 * Math.sin(elapsed * 2.2 + i);
            _dummy.scale.setScalar(s);
            _dummy.updateMatrix();
            satellites.setMatrixAt(i, _dummy.matrix);
          }
          satellites.instanceMatrix.needsUpdate = true;
          const prismAngle = elapsed * 0.65;
          floatingPrism.position.set(
            Math.cos(prismAngle) * 1.92,
            0.52 + Math.sin(elapsed * 1.35) * 0.22,
            Math.sin(prismAngle) * 0.95
          );
          floatingPrism.rotation.set(elapsed * 0.9, elapsed * 1.1, 0);
          const knotAngle = -elapsed * 0.52 + Math.PI;
          floatingKnot.position.set(
            Math.cos(knotAngle) * 1.86,
            -0.46 + Math.cos(elapsed * 1.15) * 0.2,
            Math.sin(knotAngle) * 0.9
          );
          floatingKnot.rotation.set(elapsed * 0.7, -elapsed * 0.95, elapsed * 0.35);
          cageMat.opacity = themeRef.current === "dark" ? 0.48 : 0.62;
          renderer.render(scene, camera);
        }
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = window.requestAnimationFrame(tick);
        }
      };
      tick();
      return () => {
        disposed = true;
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        window.removeEventListener("pointermove", onPointerMove);
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        pmremTexture?.dispose();
        renderer?.dispose();
        if (renderer?.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      setWebglFailed(true);
      return void 0;
    }
  }, []);
  if (webglFailed) {
    return <StaticDeveloperOrbFallback className={className} />;
  }
  return <div
    ref={mountRef}
    data-testid="hero-3d-orb"
    role="button"
    tabIndex={0}
    aria-label="Boost 3D developer orb spin"
    title="Click to spin 3D core"
    onClick={() => {
      spinBoostRef.current = Math.min(7, spinBoostRef.current + 3.8);
      playSound("click");
    }}
    onMouseEnter={() => {
      spinBoostRef.current = Math.max(spinBoostRef.current, 1.4);
    }}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        spinBoostRef.current = Math.min(7, spinBoostRef.current + 3.8);
        playSound("click");
      }
    }}
    className={`cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] rounded-full ${className}`}
  />;
}
export {
  StaticDeveloperOrbFallback,
  HeroDeveloperOrb as default
};
