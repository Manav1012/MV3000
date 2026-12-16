import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { ATHLETES } from '../data/athletes';
import { useApp } from '../context/AppContext';
import { HelmetLiquidStage } from '../components/canvas/HelmetLiquidStage';
import { HorizontalParticleStage } from '../components/canvas/HorizontalParticleStage';
import { MerchGallerySection } from '../components/home/MerchGallerySection';
import { Reviews3DSection } from '../components/home/Reviews3DSection';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const { navigate, reducedMotion } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>('.athlete-reveal-copy');
      chapters.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 82%',
              once: true,
            },
          }
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div ref={rootRef} className="bg-[#08080A] text-[#F8F9FA] pt-16">
      {/* Sections 1–5: Five Continuous Full-Viewport Athlete Chapters */}
      {ATHLETES.map((athlete, idx) => {
        const isLiquidGroup = athlete.animationGroup === 'helmet-liquid';
        const nextId =
          idx < ATHLETES.length - 1
            ? `section-${ATHLETES[idx + 1].id}`
            : 'section-merchandise';

        return (
          <section
            key={athlete.id}
            id={`section-${athlete.id}`}
            aria-labelledby={`heading-${athlete.id}`}
            className="relative min-h-[calc(100vh-4rem)] flex items-stretch border-b border-white/8 overflow-hidden"
          >
            {/* Full-bleed Interactive Visual Canvas */}
            <div className="absolute inset-0 z-0">
              {isLiquidGroup ? (
                <HelmetLiquidStage
                  imageUrl={athlete.imageUrl}
                  revealImageUrl={athlete.revealImageUrl}
                  proceduralSubject={athlete.proceduralSubject}
                  focalShiftX={0.12}
                  accentHex={athlete.accentHex}
                  label={`${athlete.name} — ${athlete.sport}`}
                />
              ) : (
                <HorizontalParticleStage
                  imageUrl={athlete.imageUrl || ''}
                  accentHex={athlete.accentHex}
                  label={`${athlete.name} — ${athlete.sport}`}
                />
              )}

              {/* Focused left-side contrast scrim leaving the right visual stage crisp and open */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08080A]/92 via-[#08080A]/36 via-35% to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080A]/82 via-transparent via-28% to-[#08080A]/35"
              />
            </div>

            {/* Editorial Foreground Content */}
            <div className="relative z-10 w-full max-w-[1520px] mx-auto px-5 md:px-8 lg:px-10 py-10 md:py-14 flex flex-col justify-between pointer-events-none">
              {/* Top chapter index line (unboxed metadata) */}
              <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-[#D1D5DB]">
                <div className="flex items-center gap-2.5">
                  <span className="text-[#D2FF00] font-semibold">{athlete.index} / 07</span>
                  <span aria-hidden="true">·</span>
                  <span>{athlete.sport}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#9CA3AF]">
                    {athlete.revealImageUrl
                      ? `Hover across the ${
                          athlete.id === 'lionel-messi'
                            ? 'football'
                            : athlete.id === 'virat-kohli'
                              ? 'helmet & bat'
                              : 'helmet'
                        } to reveal ${athlete.firstName}`
                      : isLiquidGroup
                        ? 'Hover over visual to activate liquid reveal'
                        : 'Hover & sweep horizontally for particle wave'}
                  </span>
                </div>
                <span className="text-[#9CA3AF] hidden sm:inline">{athlete.disciplineTag}</span>
              </div>

              {/* Left-tucked compact Display Title + Story giving generous hover space on the right */}
              <div className="athlete-reveal-copy my-auto py-8 max-w-xs sm:max-w-[350px] space-y-3.5 pointer-events-none">
                <h1
                  id={`heading-${athlete.id}`}
                  className="font-display font-extrabold tracking-tight text-white leading-[0.92]"
                  style={{ fontSize: 'clamp(2.5rem, 4.5vw, 4.25rem)' }}
                >
                  <span className="block">{athlete.firstName}</span>
                  <span className="block text-[#D2FF00]">{athlete.lastName}</span>
                </h1>

                <p className="text-base md:text-lg font-medium text-white/95 leading-snug">
                  {athlete.tagline}
                </p>

                <p className="text-xs md:text-sm text-[#D1D5DB] leading-relaxed">
                  {athlete.summary}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-2.5 pointer-events-auto">
                  {idx === 0 ? (
                    <button
                      type="button"
                      onClick={() => navigate('merchandise')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs md:text-sm font-bold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#e0ff4d] transition-colors cursor-pointer min-h-[42px]"
                    >
                      <span>Explore Drops</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('about')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs md:text-sm font-semibold bg-[#121316]/90 text-white border border-white/15 hover:border-[#D2FF00] hover:text-[#D2FF00] rounded-lg transition-colors cursor-pointer min-h-[42px]"
                    >
                      <span>Athlete Dossier</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => scrollToSection(nextId)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs md:text-sm font-medium text-white/85 hover:text-[#D2FF00] transition-colors cursor-pointer min-h-[42px]"
                  >
                    <span>Next Chapter</span>
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Bottom 4-Column Verified Career Telemetry Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-5 border-t border-white/10 max-w-2xl pointer-events-none">
                {athlete.metrics.map((metric) => (
                  <div key={metric.label} className="space-y-0.5">
                    <p className="font-mono text-xl md:text-2xl font-semibold tabular-nums text-white">
                      {metric.value}
                    </p>
                    <p className="text-[11px] text-[#9CA3AF]">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* Section 6: Interactive Merchandise Gallery (Max 5 Items + VIEW MORE) */}
      <MerchGallerySection />

      {/* Section 7: 3D Floating Reviews (After Merchandise, Before Footer) */}
      <Reviews3DSection />
    </div>
  );
}
