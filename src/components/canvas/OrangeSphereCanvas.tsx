import { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';

interface SpherePoint {
  x: number;
  y: number;
  z: number;
  phase: number;
}

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bornAt: number;
  lifeMs: number;
  startRadius: number;
  hueShift: number;
}

export function OrangeSphereCanvas() {
  const { reducedMotion } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stateRef = useRef({
    mouseX: 0,
    mouseY: 0,
    normX: 0,
    normY: 0,
    hasPointer: false,
    trails: [] as TrailParticle[],
    lastSpawn: 0,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;

    // Build Fibonacci 3D particle sphere points
    const NODE_COUNT = 132;
    const points: SpherePoint[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < NODE_COUNT; i++) {
      const y = 1 - (i / (NODE_COUNT - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      points.push({
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(360, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(() => resize());
    ro.observe(container);

    let rafId = 0;
    let rotY = 0;
    let rotX = 0.28;
    let smoothTiltX = 0;
    let smoothTiltY = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (width === 0 || height === 0) return;

      const st = stateRef.current;

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#08080A';
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const sphereRadius = Math.min(width, height) * 0.31;

      // Ambient warm solar core glow behind the interconnected sphere
      const coreGlow = ctx.createRadialGradient(cx, cy, sphereRadius * 0.1, cx, cy, sphereRadius * 1.6);
      coreGlow.addColorStop(0, 'rgba(255, 106, 0, 0.22)');
      coreGlow.addColorStop(0.55, 'rgba(255, 78, 0, 0.07)');
      coreGlow.addColorStop(1, 'rgba(8, 8, 10, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, width, height);

      if (!reducedMotion) {
        rotY += 0.0055;
        smoothTiltX += (st.normY * 0.45 - smoothTiltX) * 0.06;
        smoothTiltY += (st.normX * 0.55 - smoothTiltY) * 0.06;
      }

      const cosY = Math.cos(rotY + smoothTiltY);
      const sinY = Math.sin(rotY + smoothTiltY);
      const cosX = Math.cos(rotX + smoothTiltX);
      const sinX = Math.sin(rotX + smoothTiltX);

      // Project 3D sphere nodes to 2D
      const projected: { x: number; y: number; z: number; scale: number }[] = [];
      const pulseT = now * 0.0018;

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const breathe = reducedMotion ? 1 : 1 + Math.sin(pulseT + p.phase) * 0.03;

        // Rotate Y then X
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const fov = 3.2;
        const scale = fov / (fov - z2);
        const sx = cx + x1 * sphereRadius * breathe * scale;
        const sy = cy + y2 * sphereRadius * breathe * scale;

        projected.push({ x: sx, y: sy, z: z2, scale });
      }

      // Draw interconnected filaments between nearby nodes
      ctx.globalCompositeOperation = 'lighter';
      const maxLinkDist = sphereRadius * 0.42;

      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxLinkDist * maxLinkDist) {
            const dist = Math.sqrt(distSq);
            const depthFade = ((a.z + b.z) * 0.5 + 1.15) * 0.42;
            const alpha = Math.max(0, (1 - dist / maxLinkDist) * depthFade * 0.52);
            if (alpha > 0.02) {
              ctx.strokeStyle = `rgba(255, 118, 20, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw glowing orange sphere nodes
      for (const node of projected) {
        const depthAlpha = Math.max(0.18, Math.min(1, (node.z + 1.2) * 0.48));
        const r = Math.max(1.2, 2.3 * node.scale);

        const glow = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, r * 3.2);
        glow.addColorStop(0, `rgba(255, 224, 150, ${depthAlpha})`);
        glow.addColorStop(0.35, `rgba(255, 110, 0, ${depthAlpha * 0.78})`);
        glow.addColorStop(1, 'rgba(255, 80, 0, 0)');

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Interactive glowing cursor trail particles (persist ~2.5s, gradually shrinking & fading)
      if (!reducedMotion) {
        for (let i = st.trails.length - 1; i >= 0; i--) {
          const tp = st.trails[i];
          const age = now - tp.bornAt;
          if (age >= tp.lifeMs) {
            st.trails.splice(i, 1);
            continue;
          }

          const progress = age / tp.lifeMs; // 0 -> 1 over ~2.5s
          const remain = 1 - progress;
          const easeFade = remain * remain;

          tp.x += tp.vx;
          tp.y += tp.vy;
          tp.vx *= 0.975;
          tp.vy *= 0.975;

          const curRadius = Math.max(0.6, tp.startRadius * (0.2 + remain * 0.8));

          const grad = ctx.createRadialGradient(tp.x, tp.y, 0, tp.x, tp.y, curRadius * 3.4);
          grad.addColorStop(0, `rgba(255, 232, 178, ${(easeFade * 0.95).toFixed(3)})`);
          grad.addColorStop(
            0.35,
            `rgba(255, ${Math.round(112 + tp.hueShift)}, 18, ${(easeFade * 0.75).toFixed(3)})`
          );
          grad.addColorStop(1, 'rgba(255, 72, 0, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, curRadius * 3.4, 0, Math.PI * 2);
          ctx.fill();

          // Connect neighboring active trail particles with warm filaments
          if (i > 0) {
            const prev = st.trails[i - 1];
            const dist = Math.hypot(tp.x - prev.x, tp.y - prev.y);
            if (dist < 64) {
              ctx.strokeStyle = `rgba(255, 130, 32, ${(easeFade * 0.35).toFixed(3)})`;
              ctx.lineWidth = 0.85;
              ctx.beginPath();
              ctx.moveTo(tp.x, tp.y);
              ctx.lineTo(prev.x, prev.y);
              ctx.stroke();
            }
          }
        }
      }

      ctx.globalCompositeOperation = 'source-over';
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [reducedMotion]);

  const handlePointerMove = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const st = stateRef.current;

    st.mouseX = x;
    st.mouseY = y;
    st.normX = (x / rect.width - 0.5) * 2;
    st.normY = (y / rect.height - 0.5) * 2;
    st.hasPointer = true;

    if (reducedMotion) return;

    const now = performance.now();
    if (now - st.lastSpawn > 16) {
      st.lastSpawn = now;
      // Spawn 2 glowing orange trail particles that persist for 2.3–2.8 seconds
      for (let k = 0; k < 2; k++) {
        st.trails.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 0.75,
          vy: (Math.random() - 0.5) * 0.75 - 0.15,
          bornAt: now,
          lifeMs: 2300 + Math.random() * 550,
          startRadius: 3.2 + Math.random() * 3.4,
          hueShift: Math.random() * 45,
        });
      }
      if (st.trails.length > 220) {
        st.trails.splice(0, st.trails.length - 220);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => handlePointerMove(e.clientX, e.clientY)}
      onPointerDown={(e) => handlePointerMove(e.clientX, e.clientY)}
      className="relative w-full h-full min-h-[380px] overflow-hidden select-none cursor-crosshair bg-[#08080A]"
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive animated orange interconnected particle sphere with glowing cursor trail"
        className="w-full h-full block"
      />
    </div>
  );
}
