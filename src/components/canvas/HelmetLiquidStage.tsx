import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';

interface HelmetLiquidStageProps {
  imageUrl?: string;
  revealImageUrl?: string;
  proceduralSubject?: 'football';
  focalShiftX?: number;
  accentHex?: string;
  label: string;
}

interface FloatingParticle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

interface LiquidTrailNode {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

function getEffectiveShift(width: number, height: number, focalShiftX: number): number {
  const aspect = width / Math.max(1, height);
  return aspect > 1.15 ? width * focalShiftX : 0;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  focalShiftX = 0
) {
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const boxAspect = width / height;
  const shiftPx = getEffectiveShift(width, height, focalShiftX);

  let dw = width;
  let dh = height;
  let dx = 0;
  let dy = 0;
  if (imgAspect > boxAspect) {
    dw = height * imgAspect;
    dx = (width - dw) / 2;
  } else {
    dh = width / imgAspect;
    dy = (height - dh) / 2;
  }

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#08080A';
  ctx.fillRect(0, 0, width, height);

  const shiftedDx = dx + shiftPx;
  ctx.drawImage(img, shiftedDx, dy, dw, dh);

  // Softly blend left edge into obsidian when shifted right so no seam ever shows
  if (shiftedDx > 0) {
    const fadeW = Math.min(width * 0.22, shiftedDx + 110);
    const leftFade = ctx.createLinearGradient(0, 0, fadeW, 0);
    leftFade.addColorStop(0, '#08080A');
    leftFade.addColorStop(Math.min(0.85, shiftedDx / Math.max(1, fadeW)), '#08080A');
    leftFade.addColorStop(1, 'rgba(8, 8, 10, 0)');
    ctx.fillStyle = leftFade;
    ctx.fillRect(0, 0, fadeW, height);
  }
}

function drawRevealPortrait(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  focalShiftX = 0
) {
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const shiftPx = getEffectiveShift(width, height, focalShiftX);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#08080A';
  ctx.fillRect(0, 0, width, height);

  // Fit portrait cleanly to the focal zone height and align dead-center with the shifted helmet/football
  const dh = height * (imgAspect < 1.3 ? 0.94 : 0.98);
  const dw = dh * imgAspect;
  const cx = width * 0.5 + shiftPx;
  const dx = cx - dw * 0.5;
  const dy = (height - dh) * 0.5 + height * 0.015;

  ctx.save();
  ctx.filter = 'contrast(106%) saturate(95%) brightness(95%)';
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();

  // Smooth elliptical dark obsidian vignette to melt outer backdrop edges seamlessly into #08080A
  const vCy = dy + dh * 0.46;
  const rInner = Math.min(dw, dh) * 0.32;
  const rOuter = Math.min(width * 0.48, Math.max(dw, dh) * 0.56);

  const vignette = ctx.createRadialGradient(cx, vCy, rInner, cx, vCy, rOuter);
  vignette.addColorStop(0, 'rgba(8, 8, 10, 0)');
  vignette.addColorStop(0.62, 'rgba(8, 8, 10, 0.28)');
  vignette.addColorStop(0.88, 'rgba(8, 8, 10, 0.88)');
  vignette.addColorStop(1, 'rgba(8, 8, 10, 1)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

function renderProceduralFootball(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  focalShiftX = 0
) {
  ctx.clearRect(0, 0, width, height);

  const shiftPx = getEffectiveShift(width, height, focalShiftX);
  const cx = width * 0.5 + shiftPx;
  const cy = height * 0.48;

  const bgGrad = ctx.createRadialGradient(
    cx,
    height * 0.18,
    width * 0.04,
    cx,
    height * 0.55,
    width * 0.78
  );
  bgGrad.addColorStop(0, '#1e2025');
  bgGrad.addColorStop(0.42, '#0c0d10');
  bgGrad.addColorStop(1, '#050507');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  const coneGrad = ctx.createLinearGradient(cx, 0, cx, height * 0.92);
  coneGrad.addColorStop(0, 'rgba(232, 197, 110, 0.24)');
  coneGrad.addColorStop(0.55, 'rgba(232, 197, 110, 0.05)');
  coneGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(cx - width * 0.09, 0);
  ctx.lineTo(cx + width * 0.09, 0);
  ctx.lineTo(cx + width * 0.34, height);
  ctx.lineTo(cx - width * 0.34, height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const pitchY = height * 0.84;
  const floorGrad = ctx.createRadialGradient(cx, pitchY, 10, cx, pitchY, width * 0.4);
  floorGrad.addColorStop(0, 'rgba(232, 197, 110, 0.14)');
  floorGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.03)');
  floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, pitchY - 80, width, height - pitchY + 80);

  const r = Math.min(width, height) * 0.29;

  ctx.save();
  const shadowGrad = ctx.createRadialGradient(cx, pitchY, 8, cx, pitchY, r * 1.15);
  shadowGrad.addColorStop(0, 'rgba(0,0,0,0.85)');
  shadowGrad.addColorStop(0.6, 'rgba(0,0,0,0.35)');
  shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(cx, pitchY, r * 1.05, r * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  for (let i = 0; i < 160; i++) {
    const angle = (i / 160) * Math.PI * 2;
    const dist = r * (0.95 + ((i * 37) % 100) / 110);
    const px = cx + Math.cos(angle) * dist * 1.25;
    const py = cy + Math.sin(angle) * dist * 0.85;
    const sz = 0.8 + ((i * 19) % 24) / 10;
    const alpha = 0.08 + ((i * 13) % 30) / 100;
    ctx.fillStyle =
      i % 3 === 0 ? `rgba(232, 197, 110, ${alpha})` : `rgba(240, 242, 245, ${alpha * 0.7})`;
    ctx.beginPath();
    ctx.arc(px, py, sz, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const sphereGrad = ctx.createRadialGradient(
    cx - r * 0.32,
    cy - r * 0.35,
    r * 0.08,
    cx,
    cy,
    r * 1.08
  );
  sphereGrad.addColorStop(0, '#3a3d45');
  sphereGrad.addColorStop(0.35, '#191b20');
  sphereGrad.addColorStop(0.78, '#0c0d10');
  sphereGrad.addColorStop(1, '#040406');
  ctx.fillStyle = sphereGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  const drawPolygon = (
    px: number,
    py: number,
    sides: number,
    rad: number,
    rot: number,
    fill: string,
    stroke: string
  ) => {
    ctx.beginPath();
    for (let s = 0; s < sides; s++) {
      const a = rot + (s * Math.PI * 2) / sides;
      const vx = px + Math.cos(a) * rad;
      const vy = py + Math.sin(a) * rad;
      if (s === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1.5, r * 0.016);
    ctx.stroke();
  };

  drawPolygon(
    cx - r * 0.04,
    cy - r * 0.02,
    5,
    r * 0.31,
    -Math.PI / 2,
    '#090a0d',
    'rgba(232, 197, 110, 0.72)'
  );

  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
    const midX = cx - r * 0.04 + Math.cos(a) * r * 0.6;
    const midY = cy - r * 0.02 + Math.sin(a) * r * 0.6;
    drawPolygon(
      midX,
      midY,
      6,
      r * 0.33,
      a,
      'rgba(28, 30, 36, 0.68)',
      'rgba(232, 197, 110, 0.35)'
    );

    const outerA = a + Math.PI / 5;
    const outX = cx - r * 0.04 + Math.cos(outerA) * r * 0.96;
    const outY = cy - r * 0.02 + Math.sin(outerA) * r * 0.96;
    drawPolygon(
      outX,
      outY,
      5,
      r * 0.28,
      outerA,
      '#0a0b0e',
      'rgba(232, 197, 110, 0.62)'
    );
  }

  const specGrad = ctx.createRadialGradient(
    cx - r * 0.42,
    cy - r * 0.45,
    r * 0.02,
    cx - r * 0.25,
    cy - r * 0.28,
    r * 0.8
  );
  specGrad.addColorStop(0, 'rgba(255, 245, 214, 0.38)');
  specGrad.addColorStop(0.35, 'rgba(232, 197, 110, 0.14)');
  specGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = specGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  const edgeShade = ctx.createRadialGradient(cx, cy, r * 0.55, cx, cy, r);
  edgeShade.addColorStop(0, 'rgba(0,0,0,0)');
  edgeShade.addColorStop(0.85, 'rgba(0,0,0,0.45)');
  edgeShade.addColorStop(1, 'rgba(232,197,110,0.42)');
  ctx.fillStyle = edgeShade;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(232, 197, 110, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function HelmetLiquidStage({
  imageUrl,
  revealImageUrl,
  proceduralSubject,
  focalShiftX = 0.11,
  accentHex = '#D2FF00',
  label,
}: HelmetLiquidStageProps) {
  const { reducedMotion } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [imageFailed, setImageFailed] = useState(false);

  const stateRef = useRef({
    inView: true,
    pointerX: 0.5,
    pointerY: 0.5,
    smoothX: 0.5,
    smoothY: 0.5,
    vx: 0,
    vy: 0,
    active: false,
    effectStrength: 0,
    trail: [] as LiquidTrailNode[],
    particles: [] as FloatingParticle[],
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const baseCanvas = document.createElement('canvas');
    const baseCtx = baseCanvas.getContext('2d');
    const revealCanvas = document.createElement('canvas');
    const revealCtx = revealCanvas.getContext('2d');
    const maskCanvas = document.createElement('canvas');
    const maskCtx = maskCanvas.getContext('2d');
    const alphaCanvas = document.createElement('canvas');
    const alphaCtx = alphaCanvas.getContext('2d');
    if (!baseCtx || !revealCtx || !maskCtx || !alphaCtx) return;

    let baseImg: HTMLImageElement | null = null;
    let revealImg: HTMLImageElement | null = null;
    let baseReady = false;
    let revealReady = false;
    let width = 0;
    let height = 0;

    const rebuildBuffers = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      baseCanvas.width = width;
      baseCanvas.height = height;
      revealCanvas.width = width;
      revealCanvas.height = height;
      maskCanvas.width = width;
      maskCanvas.height = height;
      alphaCanvas.width = width;
      alphaCanvas.height = height;

      if (proceduralSubject === 'football') {
        if (revealImageUrl && revealImg && revealImg.complete && revealImg.naturalWidth > 0) {
          // Crisp championship football at rest -> Lionel Messi portrait revealed underneath on hover
          renderProceduralFootball(baseCtx, width, height, focalShiftX);
          drawRevealPortrait(revealCtx, revealImg, width, height, focalShiftX);
          baseReady = true;
          revealReady = true;
        } else {
          renderProceduralFootball(revealCtx, width, height, focalShiftX);
          baseCtx.save();
          baseCtx.clearRect(0, 0, width, height);
          baseCtx.filter = revealImageUrl ? 'none' : 'saturate(55%) brightness(74%) contrast(112%)';
          baseCtx.drawImage(revealCanvas, 0, 0);
          baseCtx.restore();
          baseReady = true;
          revealReady = !revealImageUrl;
        }
      } else if (baseImg && baseImg.complete && baseImg.naturalWidth > 0) {
        if (revealImageUrl && revealImg && revealImg.complete && revealImg.naturalWidth > 0) {
          // Dual-image mode: crisp helmet at rest -> athlete face revealed underneath on hover
          drawCoverImage(baseCtx, baseImg, width, height, focalShiftX);
          drawRevealPortrait(revealCtx, revealImg, width, height, focalShiftX);
          baseReady = true;
          revealReady = true;
        } else {
          // Single-image mode: subtle moody contrast at rest -> vivid liquid distortion reveal on hover
          drawCoverImage(revealCtx, baseImg, width, height, focalShiftX);
          baseCtx.save();
          baseCtx.clearRect(0, 0, width, height);
          baseCtx.filter = revealImageUrl
            ? 'none'
            : 'saturate(55%) brightness(74%) contrast(112%)';
          baseCtx.drawImage(revealCanvas, 0, 0);
          baseCtx.restore();
          baseReady = true;
          revealReady = !revealImageUrl;
        }
      }

      const count = width < 640 ? 44 : 80;
      const particles: FloatingParticle[] = [];
      for (let i = 0; i < count; i++) {
        const bx = Math.random() * width;
        const by = Math.random() * height;
        particles.push({
          x: bx,
          y: by,
          baseX: bx,
          baseY: by,
          vx: 0,
          vy: 0,
          size: 1.1 + Math.random() * 1.9,
          alpha: 0.25 + Math.random() * 0.55,
        });
      }
      stateRef.current.particles = particles;
    };

    if (revealImageUrl) {
      revealImg = new Image();
      revealImg.crossOrigin = 'anonymous';
      revealImg.onload = () => rebuildBuffers();
      revealImg.src = revealImageUrl;
    }

    if (proceduralSubject === 'football') {
      rebuildBuffers();
    } else if (imageUrl) {
      baseImg = new Image();
      baseImg.crossOrigin = 'anonymous';
      baseImg.onload = () => {
        setImageFailed(false);
        rebuildBuffers();
      };
      baseImg.onerror = () => setImageFailed(true);
      baseImg.src = imageUrl;
    }

    const resizeObs = new ResizeObserver(() => rebuildBuffers());
    resizeObs.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        stateRef.current.inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let rafId = 0;
    const startTime = performance.now();

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      const st = stateRef.current;
      if (!st.inView || !baseReady || width === 0 || height === 0) return;

      const t = (now - startTime) * 0.001;

      if (reducedMotion) {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(st.active && revealReady ? revealCanvas : baseCanvas, 0, 0);
        return;
      }

      // Strictly hover-driven activation — zero random idle drift
      const targetStrength = st.active ? 1 : 0;
      st.effectStrength += (targetStrength - st.effectStrength) * 0.1;

      const prevX = st.smoothX * width;
      const prevY = st.smoothY * height;
      st.smoothX += (st.pointerX - st.smoothX) * 0.16;
      st.smoothY += (st.pointerY - st.smoothY) * 0.16;

      const cx = st.smoothX * width;
      const cy = st.smoothY * height;
      st.vx = (cx - prevX) * 0.65 + st.vx * 0.35;
      st.vy = (cy - prevY) * 0.65 + st.vy * 0.35;

      // Update organic fluid reveal trail while hovering
      const revealRadius = Math.min(width, height) * (revealImageUrl ? 0.35 : 0.3);
      if (st.active) {
        st.trail.push({
          x: cx,
          y: cy,
          radius: revealRadius,
          alpha: 1,
        });
        if (st.trail.length > 16) st.trail.shift();
      }
      for (let i = st.trail.length - 1; i >= 0; i--) {
        st.trail[i].alpha *= st.active ? 0.91 : 0.84;
        st.trail[i].radius *= 0.988;
        if (st.trail[i].alpha < 0.025) {
          st.trail.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Clean base image at rest (helmet / football)
      ctx.drawImage(baseCanvas, 0, 0);

      if (!revealReady || (st.effectStrength < 0.005 && st.trail.length === 0)) {
        st.effectStrength = 0;
        return;
      }

      // 2. Render reveal image (driver/athlete face) with subtle liquid wave distortion along cursor movement
      const shiftX = (st.smoothX - 0.5) * -10 * st.effectStrength;
      const shiftY = (st.smoothY - 0.5) * -8 * st.effectStrength;

      maskCtx.globalCompositeOperation = 'source-over';
      maskCtx.clearRect(0, 0, width, height);
      maskCtx.drawImage(revealCanvas, shiftX, shiftY, width, height);

      const speedMag = Math.min(18, Math.hypot(st.vx, st.vy) * 0.85);
      if (speedMag > 0.8) {
        const bandTop = Math.max(0, Math.floor(cy - revealRadius));
        const bandBottom = Math.min(height, Math.ceil(cy + revealRadius));
        const sliceH = 6;
        for (let sy = bandTop; sy < bandBottom; sy += sliceH) {
          const dy = (sy - cy) / revealRadius;
          const falloff = Math.max(0, 1 - dy * dy);
          const wave = Math.sin(sy * 0.04 - t * 5.0) * speedMag * falloff * st.effectStrength;
          if (Math.abs(wave) > 0.4) {
            maskCtx.drawImage(
              revealCanvas,
              0,
              sy,
              width,
              sliceH,
              shiftX + wave,
              shiftY + sy,
              width,
              sliceH
            );
          }
        }
      }

      // 3. Borderless liquid-feathered reveal mask (zero bubble rings!)
      alphaCtx.clearRect(0, 0, width, height);
      for (const node of st.trail) {
        const grad = alphaCtx.createRadialGradient(
          node.x,
          node.y,
          node.radius * 0.18,
          node.x,
          node.y,
          node.radius
        );
        grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, node.alpha * 1.1).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(255, 255, 255, ${(node.alpha * 0.82).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        alphaCtx.fillStyle = grad;
        alphaCtx.beginPath();
        alphaCtx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        alphaCtx.fill();
      }

      maskCtx.globalCompositeOperation = 'destination-in';
      maskCtx.drawImage(alphaCanvas, 0, 0);
      maskCtx.globalCompositeOperation = 'source-over';

      ctx.drawImage(maskCanvas, 0, 0);

      // 4. Subtle cursor-displaced energy particles strictly along hover zone
      const repelR = revealRadius * 0.95;
      for (const p of st.particles) {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < repelR && st.active) {
          const force = (1 - dist / repelR) * 2.4 * st.effectStrength;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }

        p.vx += (p.baseX - p.x) * 0.055;
        p.vy += (p.baseY - p.y) * 0.055;
        p.vx *= 0.84;
        p.vy *= 0.84;
        p.x += p.vx;
        p.y += p.vy;

        const prox = Math.max(0, 1 - dist / (repelR * 1.15));
        const visAlpha = prox * p.alpha * st.effectStrength;
        if (visAlpha > 0.03) {
          const speedGlow = Math.min(1, Math.hypot(p.vx, p.vy) * 0.25);
          ctx.fillStyle = speedGlow > 0.2 ? accentHex : '#ffffff';
          ctx.globalAlpha = Math.min(0.85, visAlpha + speedGlow * 0.25 * st.effectStrength);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size + speedGlow * 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      io.disconnect();
    };
  }, [accentHex, focalShiftX, imageUrl, proceduralSubject, reducedMotion, revealImageUrl]);

  const updatePointer = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const st = stateRef.current;
    if (!st.active) {
      st.smoothX = nx;
      st.smoothY = ny;
    }
    st.pointerX = nx;
    st.pointerY = ny;
    st.active = true;

    if (!reducedMotion) {
      setTilt({
        rx: (0.5 - ny) * 5.5,
        ry: (nx - 0.5) * 7.5,
      });
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerDown={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerLeave={() => {
        stateRef.current.active = false;
        setTilt({ rx: 0, ry: 0 });
      }}
      className="relative w-full h-full overflow-hidden select-none touch-pan-y cursor-crosshair"
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(1200px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(1.015)`,
        transition: 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {imageFailed ? (
        <div className="w-full h-full bg-gradient-to-br from-[#14161a] via-[#0b0c0e] to-[#08080a] flex items-center justify-center">
          <span className="font-display text-4xl text-white/30">{label}</span>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          aria-label={`Hover-activated liquid reveal canvas for ${label}`}
          className="w-full h-full block"
        />
      )}
    </div>
  );
}
