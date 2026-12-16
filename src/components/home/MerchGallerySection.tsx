import { useState } from 'react';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatPrice } from '../../data/merchandise';
import { ProductVisual } from '../ProductVisual';

export function MerchGallerySection() {
  const { products, navigate, addToCart, reducedMotion } = useApp();
  const featured = products.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  return (
    <section
      id="section-merchandise"
      aria-labelledby="home-merch-heading"
      className="relative min-h-[92vh] bg-[#08080A] border-t border-white/8 py-20 md:py-28 flex flex-col justify-center"
    >
      <div className="max-w-[1440px] w-full mx-auto px-5 md:px-10 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-mono text-[#D2FF00] tracking-wider">
              06. Interactive Merchandise Gallery
            </p>
            <h2
              id="home-merch-heading"
              className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[0.98]"
            >
              Engineered Apparel Concept Drops
            </h2>
            <p className="text-sm md:text-base text-[#9CA3AF] leading-relaxed">
              Hover or tap any piece below to expand its technical silhouette, inspect rear engineering details, and reserve directly.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('merchandise')}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-bold tracking-wide bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#e0ff4d] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer min-h-[44px]"
          >
            <span>VIEW MORE</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Horizontal 5-item expanding interactive gallery */}
        <div className="flex flex-col lg:flex-row gap-3.5 lg:h-[520px] perspective-1200">
          {featured.map((item, idx) => {
            const isActive = activeIndex === idx;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                tabIndex={0}
                role="button"
                aria-expanded={isActive}
                aria-label={`Inspect ${item.name}`}
                className={`group relative rounded-2xl overflow-hidden border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer flex flex-col justify-end min-h-[240px] lg:min-h-0 ${
                  isActive
                    ? 'lg:flex-[2.6] border-[#D2FF00]/70 shadow-[0_24px_60px_rgba(210,255,0,0.08)]'
                    : 'lg:flex-[0.85] border-white/10 opacity-80 hover:opacity-100'
                }`}
                style={{
                  transform:
                    !reducedMotion && isActive
                      ? 'translateZ(18px) scale(1.005)'
                      : 'translateZ(0px) scale(1)',
                }}
              >
                {/* Dual-angle background layer with subtle liquid sheen */}
                <div className="absolute inset-0">
                  <div
                    className={`absolute inset-0 transition-opacity duration-500 ${
                      isActive ? 'opacity-100 scale-105' : 'opacity-85 scale-100'
                    }`}
                    style={{ transitionProperty: 'opacity, transform' }}
                  >
                    <ProductVisual
                      visualKey={item.visualKey}
                      view="front"
                      imageUrl={item.imageUrl}
                      name={item.name}
                    />
                  </div>
                  {/* Secondary technical angle peek when active & hovered */}
                  <div
                    className={`absolute inset-0 transition-opacity duration-500 pointer-events-none ${
                      isActive ? 'opacity-0 group-hover:opacity-90' : 'opacity-0'
                    }`}
                  >
                    <ProductVisual
                      visualKey={item.visualKey}
                      view="back"
                      imageUrl={item.imageUrl}
                      name={item.name}
                    />
                  </div>

                  {/* Measured contrast scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-[#08080A]/55 to-transparent" />
                </div>

                {/* Card content */}
                <div className="relative z-10 p-5 md:p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#D2FF00]">
                    <span>0{idx + 1}</span>
                    <span className="text-white/75 truncate">{item.category}</span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#9CA3AF] truncate">{item.athleteRef}</p>
                  </div>

                  {isActive && (
                    <div className="pt-2 space-y-4">
                      <p className="text-xs md:text-sm text-[#D1D5DB] leading-relaxed line-clamp-2 max-w-md">
                        {item.description}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-white/10">
                        <span className="font-mono text-lg font-semibold tabular-nums text-white">
                          {formatPrice(item.price, item.currency)}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void addToCart(item, item.sizes[0] || 'OS');
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#e0ff4d] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add to Bag</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate('merchandise');
                            }}
                            className="px-3.5 py-2 text-xs font-medium text-white border border-white/15 rounded-lg hover:border-[#D2FF00] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
