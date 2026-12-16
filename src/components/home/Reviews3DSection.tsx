import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MessageSquarePlus, Star, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VERIFIED_PRESS_QUOTES } from '../../data/athletes';
import { ShowcaseReviewItem } from '../../types';

gsap.registerPlugin(ScrollTrigger);

const REVIEW_SUBJECTS = [
  'Max Verstappen Showcase',
  'Lionel Messi Showcase',
  'Virat Kohli Showcase',
  'Saina Nehwal Showcase',
  'Salima Tete Showcase',
  'MV3000 Merchandise',
  'MV3000 Experience',
];

export function Reviews3DSection() {
  const { reviews, user, isAdmin, submitReview, deleteReview, navigate, reducedMotion } = useApp();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);

  const [composerOpen, setComposerOpen] = useState(false);
  const [subject, setSubject] = useState(REVIEW_SUBJECTS[0]);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const items: ShowcaseReviewItem[] = useMemo(() => {
    return [...reviews, ...VERIFIED_PRESS_QUOTES];
  }, [reviews]);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || reducedMotion) return;

    const ctx = gsap.context(() => {
      // Horizontal floating travel on scroll
      gsap.fromTo(
        track,
        { xPercent: 8 },
        {
          xPercent: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        }
      );

      // Per-card 3D tilt, scale, and Z-axis depth choreography
      cardsRef.current.forEach((card, idx) => {
        if (!card) return;
        const direction = idx % 2 === 0 ? 1 : -1;
        gsap.fromTo(
          card,
          {
            rotateY: direction * 18,
            rotateX: direction * -6,
            z: idx % 3 === 0 ? -90 : -45,
            scale: 0.9,
            opacity: 0.72,
          },
          {
            rotateY: direction * -14,
            rotateX: direction * 5,
            z: idx % 3 === 0 ? 48 : 18,
            scale: 1.03,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 85%',
              end: 'bottom 15%',
              scrub: 0.85,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [items.length, reducedMotion]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (body.trim().length < 10) {
      setError('Please write at least 10 characters for your review.');
      return;
    }
    setSubmitting(true);
    try {
      await submitReview({ subject, rating, body });
      setBody('');
      setRating(5);
      setComposerOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="section-reviews"
      aria-labelledby="reviews-heading"
      className="relative py-24 md:py-32 bg-[#0A0B0E] border-t border-white/8 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 mb-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-mono text-[#D2FF00] tracking-wider">
            07. 3D Voices & Verified Perspectives
          </p>
          <h2
            id="reviews-heading"
            className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[0.98]"
          >
            Genuine Member Reviews & Athlete Press Archive
          </h2>
          <p className="text-sm md:text-base text-[#9CA3AF] leading-relaxed">
            Zero fabricated testimonials. Scroll to experience live community reviews submitted by verified MV3000 members alongside documented quotes from our five featured athletes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!user) {
              navigate('login');
              return;
            }
            setComposerOpen(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#181A1F] text-white border border-white/15 hover:border-[#D2FF00] hover:text-[#D2FF00] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer min-h-[44px]"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>{user ? 'Add Your Review' : 'Sign In to Review'}</span>
        </button>
      </div>

      {/* 3D Scroll-Driven Floating Stage */}
      <div className="perspective-1600 overflow-x-auto lg:overflow-hidden pb-6 px-5 md:px-10">
        <div
          ref={trackRef}
          className="preserve-3d flex items-stretch gap-6 w-max py-6"
        >
          {items.map((item, idx) => {
            const isMember = !item.isVerifiedPress;
            const canDelete = isMember && (isAdmin || user?.uid === item.authorId);

            return (
              <article
                key={item.id}
                ref={(el) => {
                  cardsRef.current[idx] = el;
                }}
                className="w-[310px] sm:w-[360px] shrink-0 rounded-2xl bg-[#121316] border border-white/10 p-6 md:p-7 flex flex-col justify-between gap-6 shadow-[0_30px_70px_rgba(0,0,0,0.55)]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 text-xs text-[#9CA3AF]">
                    <span className={isMember ? 'text-[#D2FF00] font-mono' : 'font-mono text-white/65'}>
                      {isMember ? 'Verified Member Review' : 'Verified Press Quote'}
                    </span>
                    {isMember && (
                      <div className="flex items-center gap-0.5 text-[#D2FF00]" aria-label={`${item.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`w-3.5 h-3.5 ${
                              starIdx < item.rating ? 'fill-[#D2FF00] text-[#D2FF00]' : 'text-white/20'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <blockquote className="text-base md:text-lg text-white leading-relaxed font-medium">
                    “{item.body}”
                  </blockquote>
                </div>

                <div className="pt-4 border-t border-white/8 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{item.authorName}</p>
                    <p className="text-xs text-[#9CA3AF] truncate">
                      {isMember ? item.subject : `${item.role} · ${item.source}`}
                    </p>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => void deleteReview(item.id)}
                      aria-label="Delete your review"
                      className="p-2 rounded-md text-[#9CA3AF] hover:text-red-400 hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Review Composer Modal */}
      {composerOpen && (
        <div
          className="fixed inset-0 z-[75] bg-black/75 flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#121316] border border-white/12 p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-[#D2FF00]">Genuine Community Feedback</p>
                <h3 id="review-modal-title" className="font-display text-3xl font-bold text-white">
                  Share Your Review
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="Close review composer"
                className="w-10 h-10 rounded-lg border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {user && !user.emailVerified && (
              <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg p-3">
                Your email address is not verified yet. Please verify your email or use Google Sign-In so Firestore accepts your review.
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="review-subject" className="text-xs font-medium text-[#D1D5DB]">
                  Topic
                </label>
                <select
                  id="review-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D2FF00]"
                >
                  {REVIEW_SUBJECTS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-medium text-[#D1D5DB] block">Rating</span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                        n <= rating
                          ? 'bg-[#D2FF00]/15 border-[#D2FF00] text-[#D2FF00]'
                          : 'bg-[#0A0B0E] border-white/10 text-white/40'
                      }`}
                      aria-label={`Rate ${n} stars`}
                    >
                      <Star className={`w-4 h-4 ${n <= rating ? 'fill-[#D2FF00]' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="review-body" className="text-xs font-medium text-[#D1D5DB]">
                  Your Genuine Review (10–500 characters)
                </label>
                <textarea
                  id="review-body"
                  rows={4}
                  required
                  minLength={10}
                  maxLength={500}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Share your impression of the interactive athlete showcases or MV3000 apparel..."
                  className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#D2FF00]"
                />
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="px-4 py-2.5 text-sm text-[#9CA3AF] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-sm font-semibold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#e0ff4d] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submitting ? 'Publishing...' : 'Publish Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
