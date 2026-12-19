import { useApp } from '../context/AppContext';
import { PageId } from '../types';

const FOOTER_PAGES: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'merchandise', label: 'Merchandise' },
  { id: 'contact', label: 'Contact Us' },
  { id: 'login', label: 'Login / Register' },
];

export function Footer() {
  const { navigate, reducedMotion, toggleReducedMotion } = useApp();

  return (
    <footer className="bg-[#08080A] border-t border-white/8 text-[#9CA3AF]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <button
            type="button"
            onClick={() => navigate('home')}
            aria-label="MV3000 Home"
            className="inline-flex items-center rounded-xl overflow-hidden border border-white/10 hover:border-[#D2FF00]/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D2FF00]"
          >
            <img
              src="/assets/mv3000-wordmark.png"
              alt="MV3000"
              className="h-11 md:h-12 w-auto block object-cover"
            />
          </button>
          <p className="text-sm leading-relaxed max-w-md text-[#9CA3AF]">
            Interactive sports showcase and technical concept apparel celebrating elite precision across Formula 1, Football, Cricket, Badminton, and Indian Women’s Hockey.
          </p>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h2 className="text-xs font-mono tracking-wider text-white/70">Navigation</h2>
          <ul className="space-y-2 text-sm">
            {FOOTER_PAGES.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => navigate(item.id)}
                  className="hover:text-[#D2FF00] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4 space-y-3">
          <h2 className="text-xs font-mono tracking-wider text-white/70">Direct Channels</h2>
          <div className="space-y-2 text-sm">
            <p>
              <a
                href="mailto:manavvora06.mv@gmail.com"
                className="hover:text-[#D2FF00] transition-colors"
              >
                manavvora06.mv@gmail.com
              </a>
            </p>
            <p>
              <a href="tel:9022875271" className="font-mono tabular-nums hover:text-[#D2FF00] transition-colors">
                +91 9022875271
              </a>
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
              <a
                href="https://wa.me/919022875271"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D2FF00] transition-colors"
              >
                WhatsApp
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://www.instagram.com/manav_10____/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D2FF00] transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://discord.com/users/979423814331011123"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D2FF00] transition-colors"
              >
                Discord
              </a>
            </div>
          </div>

          <div className="pt-3">
            <button
              type="button"
              onClick={toggleReducedMotion}
              className="text-xs font-medium text-white/80 hover:text-[#D2FF00] border border-white/12 hover:border-[#D2FF00]/50 rounded-md px-3 py-1.5 transition-colors cursor-pointer"
            >
              Motion: {reducedMotion ? 'Reduced (Accessible)' : 'Full Interactive'}
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-white/8">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#6B7280]">
          <p>© {new Date().getFullYear()} MV3000. All rights reserved.</p>
          <p>Original interactive showcase · Concept apparel drops</p>
        </div>
      </div>
    </footer>
  );
}
