import { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';

interface CombinedDistortionCanvasProps {
  imageUrl: string;
  label: string;
  scrollIntensity?: number;
  backdropColor?: string;
}

interface GrainParticle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  tint: string;
  phase: number;
}

export function CombinedDistortionCanvas({
  imageUrl,
  label,
  scrollIntensity = 0,
  backdropColor = '#08080A',
}: CombinedDistortionCanvasProps) {
  const { reducedMotion } = useApp();
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollRef = useRef(scrollIntensity);
  scrollRef.current = scrollIntensity;

  const stateRef = useRef({
    inView: true,
    pointerX: 0.5,
    pointerY: 0.5,
    smoothX: 0.5,
    smoothY: 0.5,
    hovering: false,
    hoverStrength: 0,
    particles: [] as GrainParticle[],
  });

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const src = document.createElement('canvas');
    const srcCtx = src.getContext('2d');
    if (!srcCtx) return;

    let width = 0;
    let height = 0;
    let ready = false;

    const img = new Image();
    img.crossOrigin = 'anonymous';

    const resize = () => {
      const rect = box.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width));
      height = Math.max(240, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      src.width = width;
      src.height = height;

      if (img.complete && img.naturalWidth > 0) {
        const ia = img.naturalWidth / img.naturalHeight;
        const ba = width / height;
        srcCtx.clearRect(0, 0, width, height);
        srcCtx.fillStyle = backdropColor;
        srcCtx.fillRect(0, 0, width, height);

        if (ia < 1.05 && ba > 1.1) {
          const dh = height * 0.98;
          const dw = dh * ia;
          const dx = (width - dw) / 2;
          const dy = (height - dh) / 2;
          srcCtx.drawImage(img, dx, dy, dw, dh);

          const edgeW = Math.min(90, dw * 0.25);
          const lGrad = srcCtx.createLinearGradient(dx, 0, dx + edgeW, 0);
          lGrad.addColorStop(0, backdropColor);
          lGrad.addColorStop(1, 'rgba(8, 8, 10, 0)');
          srcCtx.fillStyle = lGrad;
          srcCtx.fillRect(dx - 2, dy, edgeW + 2, dh);

          const rGrad = srcCtx.createLinearGradient(dx + dw - edgeW, 0, dx + dw, 0);
          rGrad.addColorStop(0, 'rgba(8, 8, 10, 0)');
          rGrad.addColorStop(1, backdropColor);
          srcCtx.fillStyle = rGrad;
          srcCtx.fillRect(dx + dw - edgeW, dy, edgeW + 2, dh);
        } else {
          let dw = width;
          let dh = height;
          let dx = 0;
          let dy = 0;
          if (ia > ba) {
            dw = height * ia;
            dx = (width - dw) / 2;
          } else {
            dh = width / ia;
            dy = (height - dh) * 0.14;
          }
          srcCtx.drawImage(img, dx, dy, dw, dh);
        }
        ready = true;
      }

      const count = width < 640 ? 80 : 140;
      const list: GrainParticle[] = [];
      for (let i = 0; i < count; i++) {
        const hx = Math.random() * width;
        const hy = Math.random() * height;
        list.push({
          homeX: hx,
          homeY: hy,
          x: hx,
          y: hy,
          vx: 0,
          vy: 0,
          w: 6 + Math.random() * 22,
          h: 1.5 + Math.random() * 2,
          tint: i % 3 === 0 ? '#D2FF00' : '#F8F9FA',
          phase: Math.random() * Math.PI * 2,
        });
      }
      stateRef.current.particles = list;
    };

    img.onload = () => resize();
    img.src = imageUrl;

    const ro = new ResizeObserver(() => resize());
    ro.observe(box);

    const io = new IntersectionObserver(
      (entries) => {
        stateRef.current.inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(box);

    let rafId = 0;
    const t0 = performance.now();

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const st = stateRef.current;
      if (!st.inView || !ready || width === 0 || height === 0) return;

      const t = (now - t0) * 0.001;

      if (reducedMotion) {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(src, 0, 0);
        return;
      }

      // Strictly hover or active scroll velocity — zero idle random drift, zero bubble circles
      const targetHover = st.hovering ? 1 : 0;
      st.hoverStrength += (targetHover - st.hoverStrength) * 0.09;
      st.smoothX += (st.pointerX - st.smoothX) * 0.12;
      st.smoothY += (st.pointerY - st.smoothY) * 0.12;

      const scrollDisp = Math.min(1, Math.max(0, scrollRef.current));
      const totalDrive = Math.max(st.hoverStrength, scrollDisp);

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = backdropColor;
      ctx.fillRect(0, 0, width, height);

      if (totalDrive < 0.005) {
        st.hoverStrength = 0;
        ctx.drawImage(src, 0, 0);
        return;
      }

      const mx = st.smoothX * width;
      const my = st.smoothY * height;

      // Combined liquid image warping + horizontal particle slice displacement
      const strips = width < 640 ? 60 : 96;
      const sh = Math.ceil(height / strips);

      for (let i = 0; i < strips; i++) {
        const sy = i * sh;
        const distY = Math.abs(sy - my);
        const mouseBand = Math.max(0, 1 - distY / (height * 0.3)) * st.hoverStrength;

        const liquidWarp =
          Math.sin(sy * 0.036 - t * 4.4 + st.smoothX * 4) * (mouseBand * 20);
        const scrollDisperse = Math.sin(i * 0.85 + t * 5) * (scrollDisp * 28);

        const offsetX = liquidWarp + scrollDisperse;
        const offsetY = Math.cos(sy * 0.028 + t * 2.8) * (mouseBand * 4.5);

        ctx.drawImage(src, 0, sy, width, sh, offsetX, sy + offsetY, width, sh);
      }

      // Smooth horizontal particle dispersion & reformation strictly under active hover/scroll
      for (const p of st.particles) {
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist = Math.hypot(dx, dy) || 1;
        const influence = Math.max(0, 1 - dist / (Math.min(width, height) * 0.32)) * st.hoverStrength;

        const disperseTargetX =
          p.homeX +
          Math.sin(t * 2.6 + p.phase) * (scrollDisp * 54) +
          (dx / dist) * influence * 46;
        const disperseTargetY = p.homeY + (dy / dist) * influence * 14;

        p.vx += (disperseTargetX - p.x) * 0.1;
        p.vy += (disperseTargetY - p.y) * 0.1;
        p.vx *= 0.8;
        p.vy *= 0.8;
        p.x += p.vx;
        p.y += p.vy;

        const visAlpha = Math.min(0.82, influence * 0.72 + scrollDisp * 0.45);
        if (visAlpha > 0.025) {
          ctx.fillStyle = p.tint;
          ctx.globalAlpha = visAlpha;
          ctx.fillRect(p.x, p.y, p.w * (0.7 + scrollDisp * 0.8 + influence * 0.5), p.h);
        }
      }
      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [imageUrl, reducedMotion, backdropColor]);

  const handlePointer = (clientX: number, clientY: number) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const st = stateRef.current;
    if (!st.hovering) {
      st.smoothX = nx;
      st.smoothY = ny;
    }
    st.pointerX = nx;
    st.pointerY = ny;
    st.hovering = true;
  };

  return (
    <div
      ref={boxRef}
      onPointerEnter={(e) => handlePointer(e.clientX, e.clientY)}
      onPointerMove={(e) => handlePointer(e.clientX, e.clientY)}
      onPointerDown={(e) => handlePointer(e.clientX, e.clientY)}
      onPointerLeave={() => {
        stateRef.current.hovering = false;
      }}
      className="relative w-full h-full overflow-hidden select-none touch-pan-y cursor-pointer"
    >
      <canvas
        ref={canvasRef}
        aria-label={`Hover-activated combined liquid and particle distortion visual for ${label}`}
        className="w-full h-full block"
      />
    </div>
  );
}
