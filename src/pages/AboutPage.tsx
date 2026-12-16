import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { ATHLETES } from '../data/athletes';
import { useApp } from '../context/AppContext';
import { CombinedDistortionCanvas } from '../components/canvas/CombinedDistortionCanvas';

gsap.registerPlugin(ScrollTrigger);

export function AboutPage() {
  const { navigate, reducedMotion } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);
  const [heroScrollDistortion, setHeroScrollDistortion] = useState(0);
  const [selectedAthleteIdx, setSelectedAthleteIdx] = useState(0);

  const selectedAthlete = ATHLETES[selectedAthleteIdx];

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    let decayTimer: number | undefined;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: '#about-hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const velocityWave = Math.min(1, Math.abs(self.getVelocity()) / 1200);
          setHeroScrollDistortion(velocityWave);
          window.clearTimeout(decayTimer);
          decayTimer = window.setTimeout(() => setHeroScrollDistortion(0), 180);
        },
      });

      gsap.utils.toArray<HTMLElement>('.about-fade-block').forEach((block) => {
        gsap.fromTo(
          block,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: { trigger: block, start: 'top 84%', once: true },
          }
        );
      });
    }, rootRef);

    return () => {
      window.clearTimeout(decayTimer);
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="bg-[#08080A] text-[#F8F9FA] pt-16">
      {/* Combined Particle + Liquid Distortion Hero */}
      <section
        id="about-hero"
        className="relative min-h-[78vh] flex items-end border-b border-white/8 overflow-hidden"
      >
        <div className="absolute inset-0 z-0">
          <CombinedDistortionCanvas
            imageUrl="/src/assets/images/athlete_verstappen_f1_1797326876559.jpg"
            label="MV3000 Vision Hero"
            scrollIntensity={heroScrollDistortion}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080A] via-[#08080A]/70 to-[#08080A]/35"
          />
        </div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 md:px-10 py-16 md:py-24 space-y-6 pointer-events-none">
          <p className="text-xs font-mono text-[#D2FF00] tracking-wider">
            About MV3000 · Combined Particle & Liquid Architecture
          </p>
          <h1
            className="font-display font-extrabold tracking-tight text-white leading-[0.95] max-w-4xl"
            style={{ fontSize: 'clamp(2.75rem, 6vw, 5.25rem)' }}
          >
            Where Human Speed Meets Interactive Digital Craft
          </h1>
          <p className="text-base md:text-lg text-[#D1D5DB] max-w-2xl leading-relaxed">
            MV3000 is an independent sports showcase and concept apparel studio built to celebrate five extraordinary competitors across Formula 1, Football, Cricket, Badminton, and Indian Women’s Hockey.
          </p>
        </div>
      </section>

      {/* Vision & Philosophy */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28 border-b border-white/8">
        <div className="about-fade-block grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-mono text-[#D2FF00]">01. The Vision</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-white leading-none">
              Built Beyond Generic Sports Templates
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-6 text-sm md:text-base text-[#D1D5DB] leading-relaxed">
            <p>
              Great athletic moments are never static. A Formula 1 braking zone, a midfielder’s turf turn, or a shuttlecock leaving carbon strings at 400 km/h all carry physical turbulence, precision, and intent. MV3000 translates that kinetic tension directly into interactive canvas shaders, 3D scroll geometry, and tactile apparel studies.
            </p>
            <p>
              Every detail—from our dark charcoal studio lighting and high-visibility neon-lime focus states to verified career telemetry and genuine member feedback—is engineered for clarity, speed, and responsiveness on desktop and mobile alike.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-white/10">
              <div>
                <p className="font-mono text-3xl font-semibold text-white tabular-nums">05</p>
                <p className="text-xs text-[#9CA3AF] mt-1">Featured Global Athletes</p>
              </div>
              <div>
                <p className="font-mono text-3xl font-semibold text-white tabular-nums">04</p>
                <p className="text-xs text-[#9CA3AF] mt-1">Real-Time Canvas Engines</p>
              </div>
              <div>
                <p className="font-mono text-3xl font-semibold text-white tabular-nums">100%</p>
                <p className="text-xs text-[#9CA3AF] mt-1">Verified Facts & Genuine Reviews</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Five Featured Athletes Dossier with Combined Distortion Plate */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28 border-b border-white/8 space-y-12">
        <div className="about-fade-block flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-mono text-[#D2FF00]">02. The Five Icons</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-white">
              Five Disciplines. One Relentless Standard.
            </h2>
          </div>
          <p className="text-xs text-[#9CA3AF] max-w-sm">
            Select an athlete to switch the live particle-and-liquid distortion plate. Move or tap across the plate to trigger liquid ripples and particle dispersion.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Selector List */}
          <div className="lg:col-span-5 flex flex-col divide-y divide-white/8 border-y border-white/8">
            {ATHLETES.map((athlete, idx) => {
              const active = idx === selectedAthleteIdx;
              return (
                <button
                  key={athlete.id}
                  type="button"
                  onClick={() => setSelectedAthleteIdx(idx)}
                  className={`text-left py-5 px-4 transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                    active ? 'bg-[#121316]' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5 text-xs font-mono">
                      <span className={active ? 'text-[#D2FF00]' : 'text-[#6B7280]'}>
                        {athlete.index}
                      </span>
                      <span className="text-[#9CA3AF]">{athlete.sport}</span>
                    </div>
                    <p
                      className={`font-display text-2xl md:text-3xl font-bold tracking-tight ${
                        active ? 'text-white' : 'text-white/75'
                      }`}
                    >
                      {athlete.name}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-mono shrink-0 ${
                      active ? 'text-[#D2FF00]' : 'text-[#6B7280]'
                    }`}
                  >
                    {active ? 'Active' : 'Inspect'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Combined Particle + Liquid Distortion Showcase Plate */}
          <div className="lg:col-span-7 flex flex-col rounded-2xl overflow-hidden bg-[#121316] border border-white/10">
            <div className="relative h-[320px] sm:h-[380px] w-full">
              <CombinedDistortionCanvas
                imageUrl={
                  selectedAthlete.revealImageUrl ||
                  selectedAthlete.imageUrl ||
                  '/src/assets/images/merch_mv3000_capsule_1797326880753.jpg'
                }
                label={selectedAthlete.name}
                scrollIntensity={heroScrollDistortion * 0.7}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121316] via-transparent to-transparent"
              />
            </div>

            <div className="p-6 md:p-8 space-y-5 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <p className="text-xs font-mono text-[#D2FF00]">
                  {selectedAthlete.sport} · {selectedAthlete.disciplineTag}
                </p>
                <h3 className="font-display text-3xl md:text-4xl font-bold text-white">
                  {selectedAthlete.name}
                </h3>
                <p className="text-sm text-[#D1D5DB] leading-relaxed">{selectedAthlete.summary}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/8">
                {selectedAthlete.metrics.map((m) => (
                  <div key={m.label}>
                    <p className="font-mono text-lg font-semibold text-white tabular-nums">
                      {m.value}
                    </p>
                    <p className="text-xs text-[#9CA3AF]">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Merchandise Craftsmanship Section with Combined Distortion */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28">
        <div className="about-fade-block grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 relative min-h-[340px] rounded-2xl overflow-hidden border border-white/10">
            <CombinedDistortionCanvas
              imageUrl="/src/assets/images/merch_mv3000_capsule_1797326880753.jpg"
              label="MV3000 Concept Apparel"
              scrollIntensity={heroScrollDistortion * 0.5}
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-mono text-[#D2FF00]">03. Concept Merchandise</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-white leading-none">
              Technical Streetwear Engineered for Track, Pitch & Court
            </h2>
            <p className="text-sm md:text-base text-[#D1D5DB] leading-relaxed">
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
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white border border-white/15 hover:border-[#D2FF00] hover:text-[#D2FF00] rounded-lg transition-colors cursor-pointer min-h-[44px]"
              >
                <span>Contact MV3000</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
