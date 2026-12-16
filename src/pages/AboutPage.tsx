import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { ATHLETES } from '../data/athletes';
import { useApp } from '../context/AppContext';
import { CombinedDistortionCanvas } from '../components/canvas/CombinedDistortionCanvas';
import { AthleteProfile } from '../types';

gsap.registerPlugin(ScrollTrigger);

const LEFT_COLUMN_INDICES = [0, 2, 4]; // Max Verstappen, Virat Kohli, Salima Tete
const RIGHT_COLUMN_INDICES = [1, 3]; // Lionel Messi, Saina Nehwal

function getCardAspect(athlete: AthleteProfile): string {
  if (athlete.id === 'saina-nehwal' || athlete.id === 'salima-tete') {
    return 'aspect-[4/5]';
  }
  if (athlete.id === 'max-verstappen') {
    return 'aspect-[4/3]';
  }
  return 'aspect-[16/11]';
}

export function AboutPage() {
  const { navigate, reducedMotion } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const [heroScrollDistortion, setHeroScrollDistortion] = useState(0);
  const [activeModalIdx, setActiveModalIdx] = useState<number | null>(null);
  const [hoveredCardTitle, setHoveredCardTitle] = useState<string | null>(null);

  const inspectedAthlete = activeModalIdx !== null ? ATHLETES[activeModalIdx] : null;

  // Close dossier modal on Escape
  useEffect(() => {
    if (activeModalIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModalIdx(null);
      if (e.key === 'ArrowRight') {
        setActiveModalIdx((prev) => (prev === null ? 0 : (prev + 1) % ATHLETES.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveModalIdx((prev) =>
          prev === null ? 0 : (prev - 1 + ATHLETES.length) % ATHLETES.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModalIdx]);

  // Live fluid cursor follower on desktop pointers
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let visible = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        curX = targetX;
        curY = targetY;
        visible = true;
        cursorEl.style.opacity = '1';
      }
    };

    const onLeave = () => {
      visible = false;
      cursorEl.style.opacity = '0';
    };

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      curX += (targetX - curX) * 0.16;
      curY += (targetY - curY) * 0.16;
      cursorEl.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  // Live fluid scroll velocity skew + scrubbed GSAP choreography
  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;

    let decayTimer: number | undefined;
    let lastScrollY = window.scrollY;
    let currentSkew = 0;
    let velocityRaf = 0;

    const updateVelocityFluid = () => {
      velocityRaf = requestAnimationFrame(updateVelocityFluid);
      const nowY = window.scrollY;
      const delta = nowY - lastScrollY;
      lastScrollY = nowY;

      const targetSkew = Math.max(-1.35, Math.min(1.35, delta * 0.042));
      currentSkew += (targetSkew - currentSkew) * 0.12;

      if (rootRef.current) {
        rootRef.current.style.setProperty('--fluid-skew', `${currentSkew.toFixed(3)}deg`);
      }

      const speedNorm = Math.min(1, Math.abs(delta) / 38);
      if (speedNorm > 0.04) {
        setHeroScrollDistortion(speedNorm);
        window.clearTimeout(decayTimer);
        decayTimer = window.setTimeout(() => setHeroScrollDistortion(0), 160);
      }
    };

    velocityRaf = requestAnimationFrame(updateVelocityFluid);

    const ctx = gsap.context(() => {
      // 1. Pinned Casa Momo-inspired fluid opening corridor
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#about-hero-corridor',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.25,
        },
      });

      heroTl
        .to(
          '.hero-corner-top',
          { y: -70, opacity: 0, ease: 'power1.inOut', duration: 0.38 },
          0
        )
        .to(
          '.hero-corner-bottom',
          { y: 70, opacity: 0, ease: 'power1.inOut', duration: 0.38 },
          0
        )
        .to(
          '.hero-intro-caption',
          { y: -40, opacity: 0, ease: 'power1.inOut', duration: 0.34 },
          0
        )
        .to(
          '.hero-bg-plate',
          { scale: 1.09, opacity: 0.2, ease: 'none', duration: 0.55 },
          0
        )
        .fromTo(
          '.hero-manifesto-layer',
          { y: 72, opacity: 0 },
          { y: 0, opacity: 1, ease: 'power2.out', duration: 0.34 },
          0.16
        )
        .to(
          '.hero-manifesto-layer',
          { y: -90, opacity: 0.18, ease: 'power1.in', duration: 0.35 },
          0.54
        )
        .fromTo(
          '.hero-rising-card',
          { yPercent: 95, scale: 0.88 },
          { yPercent: 0, scale: 1, ease: 'power2.out', duration: 0.52 },
          0.42
        );

      // 2. Vision section scrubbed glide
      gsap.fromTo(
        '.vision-left-glide',
        { y: 42, opacity: 0.35 },
        {
          y: -18,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about-vision-section',
            start: 'top 88%',
            end: 'bottom 35%',
            scrub: 1.3,
          },
        }
      );

      gsap.fromTo(
        '.vision-right-glide',
        { y: 68, opacity: 0.35 },
        {
          y: -8,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about-vision-section',
            start: 'top 90%',
            end: 'bottom 30%',
            scrub: 1.45,
          },
        }
      );

      // 3. Staggered dual-speed columns for The Five Icons
      gsap.fromTo(
        '.masonry-col-left',
        { y: 36 },
        {
          y: -44,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about-icons-grid',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.35,
          },
        }
      );

      gsap.fromTo(
        '.masonry-col-right',
        { y: 110 },
        {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about-icons-grid',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.55,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>('.masonry-fluid-card').forEach((card) => {
        gsap.fromTo(
          card,
          { y: 48, scale: 0.94, opacity: 0.25 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              end: 'top 46%',
              scrub: 1.15,
            },
          }
        );
      });

      // 4. Concept Merchandise finale opposing scrub
      gsap.fromTo(
        '.merch-finale-plate',
        { y: 56, scale: 0.92 },
        {
          y: -16,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about-merch-section',
            start: 'top 92%',
            end: 'center center',
            scrub: 1.35,
          },
        }
      );

      gsap.fromTo(
        '.merch-finale-copy',
        { y: 40, opacity: 0.3 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about-merch-section',
            start: 'top 86%',
            end: 'center 55%',
            scrub: 1.3,
          },
        }
      );
    }, rootRef);

    return () => {
      cancelAnimationFrame(velocityRaf);
      window.clearTimeout(decayTimer);
      ctx.revert();
    };
  }, [reducedMotion]);

  const renderAthleteCard = (athleteIdx: number) => {
    const athlete = ATHLETES[athleteIdx];
    const visualUrl =
      athlete.revealImageUrl ||
      athlete.imageUrl ||
      '/src/assets/images/merch_mv3000_capsule_1797326880753.jpg';

    return (
      <article
        key={athlete.id}
        className="masonry-fluid-card group space-y-5"
        style={{
          transform: 'skewY(var(--fluid-skew, 0deg))',
          willChange: 'transform',
        }}
      >
        <button
          type="button"
          onClick={() => setActiveModalIdx(athleteIdx)}
          onPointerEnter={() => setHoveredCardTitle(athlete.name)}
          onPointerLeave={() => setHoveredCardTitle(null)}
          aria-label={`Inspect dossier for ${athlete.name}`}
          className={`relative block w-full ${getCardAspect(
            athlete
          )} rounded-2xl overflow-hidden bg-[#121410] border border-[#EFEAD8]/12 hover:border-[#D2FF00]/60 transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#D2FF00]`}
        >
          <CombinedDistortionCanvas
            imageUrl={visualUrl}
            label={`${athlete.name} Showcase`}
            scrollIntensity={heroScrollDistortion * 0.75}
            backdropColor="#0B0D09"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D09]/70 via-transparent to-transparent"
          />
        </button>

        {/* Clean unboxed editorial metadata strip beneath card */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 px-1">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-[#D2FF00]">
              <span>{athlete.index}</span>
              <span aria-hidden="true" className="text-[#A7A494]">
                ·
              </span>
              <span className="text-[#A7A494]">{athlete.sport}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveModalIdx(athleteIdx)}
              className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#F2EFE0] hover:text-[#D2FF00] transition-colors cursor-pointer text-left"
            >
              {athlete.name}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[#A7A494] tabular-nums">
            <span>
              {athlete.metrics[0].label}:{' '}
              <strong className="text-[#F2EFE0] font-semibold">{athlete.metrics[0].value}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {athlete.metrics[1].label}:{' '}
              <strong className="text-[#F2EFE0] font-semibold">{athlete.metrics[1].value}</strong>
            </span>
          </div>
        </div>

        <p className="text-sm text-[#B8B4A6] leading-relaxed px-1 max-w-xl">{athlete.summary}</p>
      </article>
    );
  };

  return (
    <div
      ref={rootRef}
      className="relative bg-gradient-to-b from-[#0B0D09] via-[#0B0D09] to-[#08080A] text-[#F2EFE0]"
    >
      {/* Smooth fluid custom cursor dot / hover label (desktop fine pointer only) */}
      {!reducedMotion && (
        <div
          ref={cursorRef}
          aria-hidden="true"
          className="hidden lg:flex fixed top-0 left-0 z-50 pointer-events-none opacity-0 transition-[opacity] duration-200 items-center justify-center"
        >
          {hoveredCardTitle ? (
            <div className="px-3.5 py-2 rounded-lg bg-[#F2EFE0] text-[#0B0D09] text-xs font-semibold tracking-tight shadow-2xl flex items-center gap-1.5 whitespace-nowrap">
              <span>Inspect {hoveredCardTitle}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </div>
          ) : (
            <div className="w-2.5 h-2.5 rounded-full bg-[#F2EFE0] shadow-[0_0_12px_rgba(242,239,224,0.45)]" />
          )}
        </div>
      )}

      {/* 1. Pinned Live Fluid Hero Corridor */}
      <section
        id="about-hero-corridor"
        className={`relative border-b border-[#EFEAD8]/10 ${
          reducedMotion ? 'min-h-[85vh] pt-16' : 'min-h-[205vh]'
        }`}
      >
        <div
          className={
            reducedMotion
              ? 'relative min-h-[80vh] w-full overflow-hidden flex items-end py-16'
              : 'sticky top-0 h-[100dvh] w-full overflow-hidden flex items-center justify-center'
          }
        >
          {/* Atmospheric Distortion Canvas */}
          <div className="hero-bg-plate absolute inset-0 z-0">
            <CombinedDistortionCanvas
              imageUrl="/src/assets/images/athlete_verstappen_f1_1797326876559.jpg"
              label="MV3000 Vision Hero"
              scrollIntensity={heroScrollDistortion}
              backdropColor="#0B0D09"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B0D09]/55 via-[#0B0D09]/35 to-[#0B0D09]/92"
            />
          </div>

          {/* Corner Split Monumental Wordmarks (CASA / MOMO inspired) */}
          <div className="pointer-events-none absolute inset-x-0 top-20 md:top-24 z-10 max-w-[1440px] mx-auto px-5 md:px-10">
            <span
              className="hero-corner-top block font-display font-extrabold tracking-tight text-[#F2EFE0] leading-[0.86]"
              style={{ fontSize: 'clamp(4.25rem, 11vw, 9.5rem)' }}
            >
              MV
            </span>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-6 md:bottom-10 z-10 max-w-[1440px] mx-auto px-5 md:px-10 flex justify-end">
            <span
              className="hero-corner-bottom block font-display font-extrabold tracking-tight text-[#F2EFE0] leading-[0.86]"
              style={{ fontSize: 'clamp(4.25rem, 11vw, 9.5rem)' }}
            >
              3000
            </span>
          </div>

          {/* Bottom-Left Opening Intro & Primary Action */}
          <div className="hero-intro-caption absolute inset-x-0 bottom-8 md:bottom-12 z-20 max-w-[1440px] mx-auto px-5 md:px-10 pointer-events-none">
            <div className="max-w-lg space-y-4 pointer-events-auto">
              <p className="text-xs font-mono text-[#D2FF00]">
                About MV3000 · Interactive Sports Studio
              </p>
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#F2EFE0] leading-[0.98]">
                Where Human Speed Meets Interactive Digital Craft
              </h1>
              <p className="text-sm md:text-base text-[#D6D2C4] leading-relaxed max-w-md">
                MV3000 is an independent sports showcase and concept apparel studio built to celebrate five extraordinary competitors across Formula 1, Football, Cricket, Badminton, and Indian Women’s Hockey.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => navigate('merchandise')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#F2EFE0] text-[#0B0D09] rounded-lg hover:bg-[#D2FF00] transition-colors cursor-pointer min-h-[42px]"
                >
                  <span>Explore Merchandise</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Mid-Scroll Emerging Editorial Manifesto */}
          {!reducedMotion && (
            <div className="hero-manifesto-layer pointer-events-none relative z-10 max-w-4xl mx-auto px-6 text-center space-y-5">
              <p className="text-xs font-mono text-[#D2FF00]">Kinetic Architecture</p>
              <h2
                className="font-display font-bold tracking-tight text-[#F2EFE0] leading-[0.96]"
                style={{ fontSize: 'clamp(2.4rem, 5.2vw, 4.75rem)' }}
              >
                Between Precision Telemetry and Fluid Digital Motion
              </h2>
              <p className="text-sm md:text-lg text-[#C9C5B6] max-w-2xl mx-auto leading-relaxed">
                Great athletic moments are never static. Every surface shifts, stretches, and reforms as you move through the story.
              </p>
            </div>
          )}

          {/* Rising Rounded Full-Width Showcase Card (00:02 video beat) */}
          {!reducedMotion && (
            <div className="hero-rising-card absolute inset-x-0 bottom-6 md:bottom-10 top-20 md:top-24 z-20 max-w-[1440px] mx-auto px-5 md:px-10 pointer-events-auto">
              <div className="relative w-full h-full rounded-[26px] md:rounded-[32px] overflow-hidden border border-[#EFEAD8]/15 bg-[#121410] shadow-2xl">
                <CombinedDistortionCanvas
                  imageUrl="/src/assets/images/merch_mv3000_capsule_1797326880753.jpg"
                  label="MV3000 Studio Capsule"
                  scrollIntensity={heroScrollDistortion}
                  backdropColor="#121410"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D09]/85 via-transparent to-[#0B0D09]/25"
                />
                <div className="pointer-events-none absolute bottom-6 left-6 right-6 md:bottom-10 md:left-10 md:right-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-[#D2FF00]">
                      Combined Particle & Liquid Engine
                    </p>
                    <p className="font-display text-2xl md:text-4xl font-bold text-[#F2EFE0]">
                      Real-Time Surface Physics
                    </p>
                  </div>
                  <p className="text-xs font-mono text-[#C9C5B6]">
                    Hover across plate or keep scrolling
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Vision & Philosophy with Scrubbed Editorial Glide */}
      <section
        id="about-vision-section"
        className="max-w-[1440px] mx-auto px-5 md:px-10 py-24 md:py-32 border-b border-[#EFEAD8]/10"
      >
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
          style={{
            transform: 'skewY(var(--fluid-skew, 0deg))',
            willChange: 'transform',
          }}
        >
          <div className="vision-left-glide lg:col-span-5 space-y-4">
            <p className="text-xs font-mono text-[#D2FF00]">01. The Vision</p>
            <h2 className="font-display text-4xl md:text-6xl font-bold tracking-tight text-[#F2EFE0] leading-[0.95]">
              Built Beyond Generic Sports Templates
            </h2>
          </div>

          <div className="vision-right-glide lg:col-span-7 space-y-6 text-sm md:text-base text-[#C9C5B6] leading-relaxed">
            <p>
              Great athletic moments are never static. A Formula 1 braking zone, a midfielder’s turf turn, or a shuttlecock leaving carbon strings at 400 km/h all carry physical turbulence, precision, and intent. MV3000 translates that kinetic tension directly into interactive canvas shaders, 3D scroll geometry, and tactile apparel studies.
            </p>
            <p>
              Every detail—from our dark charcoal studio lighting and high-visibility neon-lime focus states to verified career telemetry and genuine member feedback—is engineered for clarity, speed, and responsiveness on desktop and mobile alike.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-[#EFEAD8]/12">
              <div>
                <p className="font-mono text-3xl md:text-4xl font-semibold text-[#F2EFE0] tabular-nums">
                  05
                </p>
                <p className="text-xs text-[#A7A494] mt-1">Featured Global Athletes</p>
              </div>
              <div>
                <p className="font-mono text-3xl md:text-4xl font-semibold text-[#F2EFE0] tabular-nums">
                  04
                </p>
                <p className="text-xs text-[#A7A494] mt-1">Real-Time Canvas Engines</p>
              </div>
              <div>
                <p className="font-mono text-3xl md:text-4xl font-semibold text-[#F2EFE0] tabular-nums">
                  100%
                </p>
                <p className="text-xs text-[#A7A494] mt-1">Verified Facts & Genuine Reviews</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Asymmetrical Dual-Speed Staggered Gallery: Five Featured Athletes */}
      <section
        id="about-icons-grid"
        className="max-w-[1440px] mx-auto px-5 md:px-10 py-24 md:py-32 border-b border-[#EFEAD8]/10 space-y-14 md:space-y-20"
      >
        {/* Editorial Count Header Strip (matching reference 00:03) */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#EFEAD8]/12 pb-6">
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-sm text-[#D2FF00] tabular-nums">05</span>
              <span className="text-xs font-mono text-[#A7A494]">
                02. The Five Icons · Interactive Fluid Dossiers
              </span>
            </div>
            <h2 className="font-display text-4xl md:text-6xl font-bold tracking-tight text-[#F2EFE0] leading-none">
              Five Disciplines. One Relentless Standard.
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#A7A494] max-w-md">
              Scroll to glide both columns past each other. Hover any showcase plate for liquid particle distortion, or click any icon to inspect their full dossier.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {ATHLETES.map((athlete, idx) => (
                <button
                  key={athlete.id}
                  type="button"
                  onClick={() => setActiveModalIdx(idx)}
                  className="px-3 py-1.5 text-xs font-mono text-[#C9C5B6] hover:text-[#0B0D09] hover:bg-[#D2FF00] border border-[#EFEAD8]/12 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  {athlete.index} · {athlete.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Staggered Two-Column Dual-Speed Masonry */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="masonry-col-left md:col-span-6 space-y-20 lg:space-y-28">
            {LEFT_COLUMN_INDICES.map((idx) => renderAthleteCard(idx))}
          </div>

          <div className="masonry-col-right md:col-span-6 md:mt-36 space-y-20 lg:space-y-28">
            {RIGHT_COLUMN_INDICES.map((idx) => renderAthleteCard(idx))}
          </div>
        </div>
      </section>

      {/* 4. Concept Merchandise Finale */}
      <section
        id="about-merch-section"
        className="max-w-[1440px] mx-auto px-5 md:px-10 py-24 md:py-32"
      >
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
          style={{
            transform: 'skewY(var(--fluid-skew, 0deg))',
            willChange: 'transform',
          }}
        >
          <div className="merch-finale-plate lg:col-span-6 relative h-[360px] md:h-[460px] rounded-[24px] overflow-hidden border border-[#EFEAD8]/12 bg-[#121410]">
            <CombinedDistortionCanvas
              imageUrl="/src/assets/images/merch_mv3000_capsule_1797326880753.jpg"
              label="MV3000 Concept Apparel"
              scrollIntensity={heroScrollDistortion * 0.6}
              backdropColor="#121410"
            />
          </div>

          <div className="merch-finale-copy lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-mono text-[#D2FF00]">03. Concept Merchandise</p>
            <h2 className="font-display text-4xl md:text-6xl font-bold tracking-tight text-[#F2EFE0] leading-[0.95]">
              Technical Streetwear Engineered for Track, Pitch & Court
            </h2>
            <p className="text-sm md:text-base text-[#C9C5B6] leading-relaxed">
              Each piece in the MV3000 collection pairs deep obsidian matte fabrics with surgical lime detailing—translating carbon shells, breathable match knits, and ballistic court gear into wearable concept drops. Explore every item from multiple angles in our interactive storefront.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('merchandise')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#e0ff4d] transition-colors cursor-pointer min-h-[44px]"
              >
                <span>Explore Merchandise</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#F2EFE0] border border-[#EFEAD8]/20 hover:border-[#D2FF00] hover:text-[#D2FF00] rounded-lg transition-colors cursor-pointer min-h-[44px]"
              >
                <span>Contact MV3000</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Athlete Dossier Modal */}
      {inspectedAthlete && activeModalIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${inspectedAthlete.name} Dossier`}
          className="fixed inset-0 z-50 bg-[#08080A]/85 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
          onClick={() => setActiveModalIdx(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#11130E] border border-[#EFEAD8]/15 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveModalIdx(null)}
              aria-label="Close athlete dossier"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-lg bg-[#0B0D09]/85 border border-[#EFEAD8]/15 text-[#F2EFE0] hover:border-[#D2FF00] hover:text-[#D2FF00] flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="md:col-span-6 relative h-[320px] md:h-auto md:min-h-[460px] bg-[#0B0D09]">
              <CombinedDistortionCanvas
                imageUrl={
                  inspectedAthlete.revealImageUrl ||
                  inspectedAthlete.imageUrl ||
                  '/src/assets/images/merch_mv3000_capsule_1797326880753.jpg'
                }
                label={inspectedAthlete.name}
                backdropColor="#0B0D09"
              />
            </div>

            <div className="md:col-span-6 p-6 md:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <p className="text-xs font-mono text-[#D2FF00]">
                  {inspectedAthlete.index} · {inspectedAthlete.sport} ·{' '}
                  {inspectedAthlete.disciplineTag}
                </p>
                <h3 className="font-display text-4xl font-bold tracking-tight text-[#F2EFE0] leading-none">
                  {inspectedAthlete.name}
                </h3>
                <p className="text-sm text-[#C9C5B6] leading-relaxed">{inspectedAthlete.summary}</p>

                <div className="pt-3 border-t border-[#EFEAD8]/10 space-y-2">
                  <p className="text-sm italic text-[#F2EFE0] leading-relaxed">
                    “{inspectedAthlete.quote.text}”
                  </p>
                  <p className="text-xs font-mono text-[#A7A494]">
                    {inspectedAthlete.quote.attribution} · {inspectedAthlete.quote.context}
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#EFEAD8]/10">
                  {inspectedAthlete.metrics.map((m) => (
                    <div key={m.label}>
                      <p className="font-mono text-xl font-semibold text-[#F2EFE0] tabular-nums">
                        {m.value}
                      </p>
                      <p className="text-xs text-[#A7A494]">{m.label}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#EFEAD8]/10">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveModalIdx((activeModalIdx - 1 + ATHLETES.length) % ATHLETES.length)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-[#C9C5B6] hover:text-[#D2FF00] cursor-pointer py-2"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous Icon</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModalIdx((activeModalIdx + 1) % ATHLETES.length)}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-[#C9C5B6] hover:text-[#D2FF00] cursor-pointer py-2"
                  >
                    <span>Next Icon</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
