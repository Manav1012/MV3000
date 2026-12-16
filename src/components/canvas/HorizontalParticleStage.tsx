import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';

interface HorizontalParticleStageProps {
  imageUrl: string;
  accentHex?: string;
  label: string;
}

interface ShardParticle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  len: number;
  vx: number;
  color: string;
  alpha: number;
  phase: number;
}

export function HorizontalParticleStage({
  imageUrl,
  accentHex = '#D2FF00',
  label,
}: HorizontalParticleStageProps) {
  const { reducedMotion } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  const stateRef = useRef({
    inView: true,
    pointerX: 0.5,
    pointerY: 0.5,
    smoothY: 0.5,
    velocityX: 0,
    lastClientX: 0,
    energy: 0,
    hovering: false,
    shards: [] as ShardParticle[],
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const srcCanvas = document.createElement('canvas');
    const srcCtx = srcCanvas.getContext('2d');
    if (!srcCtx) return;

    let width = 0;
    let height = 0;
    let imgLoaded = false;

    const img = new Image();
    img.crossOrigin = 'anonymous';

    const buildStage = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      srcCanvas.width = width;
      srcCanvas.height = height;

      if (img.complete && img.naturalWidth > 0) {
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const boxAspect = width / height;

        srcCtx.clearRect(0, 0, width, height);
        srcCtx.fillStyle = '#08080A';
        srcCtx.fillRect(0, 0, width, height);

        if (imgAspect < 1.05 && boxAspect > 1.1) {
          // Vertical portrait on landscape viewport: fit uncropped shifted slightly right and feather edges into obsidian
          const dh = height * 0.96;
          const dw = dh * imgAspect;
          const cx = width * 0.62;
          const dx = cx - dw * 0.5;
          const dy = (height - dh) * 0.5 + height * 0.015;

          // Subtle studio spotlight behind portrait
          const glow = srcCtx.createRadialGradient(cx, height * 0.45, 20, cx, height * 0.45, dw * 0.95);
          glow.addColorStop(0, 'rgba(210, 255, 0, 0.08)');
          glow.addColorStop(0.55, 'rgba(255, 255, 255, 0.03)');
          glow.addColorStop(1, 'rgba(8, 8, 10, 0)');
          srcCtx.fillStyle = glow;
          srcCtx.fillRect(0, 0, width, height);

          srcCtx.save();
          srcCtx.filter = 'contrast(105%) brightness(96%)';
          srcCtx.drawImage(img, dx, dy, dw, dh);
          srcCtx.restore();

          // Soft left & right vertical edge feathering into #08080A
          const edgeW = Math.min(120, dw * 0.28);
          const leftMask = srcCtx.createLinearGradient(dx, 0, dx + edgeW, 0);
          leftMask.addColorStop(0, '#08080A');
          leftMask.addColorStop(1, 'rgba(8, 8, 10, 0)');
          srcCtx.fillStyle = leftMask;
          srcCtx.fillRect(dx - 2, dy, edgeW + 2, dh);

          const rightMask = srcCtx.createLinearGradient(dx + dw - edgeW, 0, dx + dw, 0);
          rightMask.addColorStop(0, 'rgba(8, 8, 10, 0)');
          rightMask.addColorStop(1, '#08080A');
          srcCtx.fillStyle = rightMask;
          srcCtx.fillRect(dx + dw - edgeW, dy, edgeW + 2, dh);

          const bottomMask = srcCtx.createLinearGradient(0, dy + dh * 0.72, 0, dy + dh);
          bottomMask.addColorStop(0, 'rgba(8, 8, 10, 0)');
          bottomMask.addColorStop(1, '#08080A');
          srcCtx.fillStyle = bottomMask;
          srcCtx.fillRect(dx - 2, dy + dh * 0.72, dw + 4, dh * 0.28 + 2);
        } else {
          let dw = width;
          let dh = height;
          let dx = 0;
          let dy = 0;
          if (imgAspect > boxAspect) {
            dw = height * imgAspect;
            dx = (width - dw) / 2;
          } else {
            dh = width / imgAspect;
            dy = (height - dh) * 0.18;
          }
          srcCtx.drawImage(img, dx, dy, dw, dh);
        }
        imgLoaded = true;
      }

      const count = width < 640 ? 90 : 170;
      const shards: ShardParticle[] = [];
      for (let i = 0; i < count; i++) {
        const bx = Math.random() * width;
        const by = Math.random() * height;
        shards.push({
          x: bx,
          y: by,
          baseX: bx,
          baseY: by,
          len: 8 + Math.random() * 32,
          vx: 0,
          color: i % 4 === 0 ? accentHex : i % 3 === 0 ? '#E5E7EB' : '#9CA3AF',
          alpha: 0.22 + Math.random() * 0.52,
          phase: Math.random() * Math.PI * 2,
        });
      }
      stateRef.current.shards = shards;
    };

    img.onload = () => {
      setFailed(false);
      buildStage();
    };
    img.onerror = () => setFailed(true);
    img.src = imageUrl;

    const ro = new ResizeObserver(() => buildStage());
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        stateRef.current.inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const st = stateRef.current;
      if (!st.inView || !imgLoaded || width === 0 || height === 0) return;

      const t = (now - start) * 0.001;

      if (reducedMotion) {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(srcCanvas, 0, 0);
        return;
      }

      // Strictly hover-driven activation — zero random distortion when idle
      const targetEnergy = st.hovering ? 1 : 0;
      st.energy += (targetEnergy - st.energy) * 0.09;
      st.smoothY += (st.pointerY - st.smoothY) * 0.12;
      st.velocityX *= 0.89;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#08080A';
      ctx.fillRect(0, 0, width, height);

      if (st.energy < 0.005 && Math.abs(st.velocityX) < 0.2) {
        st.energy = 0;
        ctx.drawImage(srcCanvas, 0, 0);
        return;
      }

      const ribbonCount = width < 640 ? 64 : 108;
      const sliceH = Math.ceil(height / ribbonCount);
      const focusY = st.smoothY * height;
      const bandRadius = height * 0.26;

      for (let i = 0; i < ribbonCount; i++) {
        const sy = i * sliceH;
        const distY = Math.abs(sy - focusY);
        const proximity = Math.max(0, 1 - distY / bandRadius);
        const smoothProx = proximity * proximity * (3 - 2 * proximity);

        const fragmentWave =
          Math.sin(i * 0.58 - t * 6.2) *
          (22 * st.energy + Math.abs(st.velocityX) * 0.9) *
          smoothProx;
        const directionalShear = st.velocityX * 1.45 * smoothProx * st.energy;
        const offsetX = fragmentWave + directionalShear;

        ctx.drawImage(srcCanvas, 0, sy, width, sliceH, offsetX, sy, width, sliceH);

        if (smoothProx > 0.52 && Math.abs(offsetX) > 8) {
          ctx.fillStyle = `${accentHex}20`;
          ctx.fillRect(offsetX + (offsetX > 0 ? -10 : 10), sy, width, Math.max(1, sliceH * 0.28));
        }
      }

      // Fragmented horizontal kinetic particles visible only during active hover
      for (const s of st.shards) {
        const dy = Math.abs(s.baseY - focusY);
        const prox = Math.max(0, 1 - dy / (bandRadius * 1.15));
        const waveDrive =
          Math.sin(t * 4.2 + s.phase) *
          (26 * st.energy + Math.abs(st.velocityX) * 1.1) *
          prox;
        const targetX = s.baseX + waveDrive + st.velocityX * 2.1 * prox * st.energy;

        s.vx += (targetX - s.x) * 0.14;
        s.vx *= 0.78;
        s.x += s.vx;

        const alpha = Math.min(0.88, s.alpha * prox * st.energy * 1.25);
        if (alpha > 0.02) {
          ctx.fillStyle = s.color;
          ctx.globalAlpha = alpha;
          ctx.fillRect(s.x, s.baseY, s.len * (0.65 + prox * 1.1), prox > 0.45 ? 2 : 1.2);
        }
      }
      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [accentHex, imageUrl, reducedMotion]);

  const handleMove = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const st = stateRef.current;
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    if (!st.hovering) {
      st.smoothY = ny;
    }
    const dx = st.lastClientX ? clientX - st.lastClientX : 0;
    st.lastClientX = clientX;
    st.pointerX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    st.pointerY = ny;
    st.velocityX = Math.max(-42, Math.min(42, st.velocityX * 0.55 + dx * 0.85));
    st.hovering = true;
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={(e) => handleMove(e.clientX, e.clientY)}
      onPointerMove={(e) => handleMove(e.clientX, e.clientY)}
      onPointerDown={(e) => {
        handleMove(e.clientX, e.clientY);
        stateRef.current.velocityX = (Math.random() > 0.5 ? 1 : -1) * 28;
      }}
      onPointerLeave={() => {
        stateRef.current.hovering = false;
        stateRef.current.lastClientX = 0;
      }}
      className="relative w-full h-full overflow-hidden select-none touch-pan-y cursor-ew-resize"
    >
      {failed ? (
        <div className="w-full h-full bg-[#121316] flex items-center justify-center">
          <span className="font-display text-4xl text-white/30">{label}</span>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          aria-label={`Hover-activated horizontal particle distortion showcase for ${label}`}
          className="w-full h-full block"
        />
      )}
    </div>
  );
}
