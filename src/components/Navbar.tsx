import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types';

const NAV_LINKS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'merchandise', label: 'Merchandise' },
  { id: 'contact', label: 'Contact' },
  { id: 'login', label: 'Account' },
];

export function Navbar() {
  const { page, navigate, cartCount, setCartOpen, user } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: PageId) => {
    navigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#08080A]/90 border-b border-white/8">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="MV3000 Home"
          className="inline-flex items-center shrink-0 rounded-lg overflow-hidden border border-white/10 hover:border-[#D2FF00]/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D2FF00]"
        >
          <img
            src="/assets/mv3000-wordmark.png"
            alt="MV3000"
            className="h-9 md:h-10 w-auto block object-cover"
          />
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const active = page === link.id;
            const label = link.id === 'login' && user ? 'Member Hub' : link.label;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D2FF00] rounded ${
                  active ? 'text-white' : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                {label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#D2FF00] transition-transform duration-200 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Shopping Bag) + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open shopping bag with ${cartCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-semibold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#deff40] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-white"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Bag</span>
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/10 text-white hover:border-[#D2FF00] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation sheet */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0E0F12] border-b border-white/10 px-5 py-4 space-y-1">
          {NAV_LINKS.map((link) => {
            const active = page === link.id;
            const label = link.id === 'login' && user ? 'Member Hub' : link.label;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`w-full text-left px-4 py-3 rounded-lg text-base font-medium transition-colors flex items-center justify-between cursor-pointer ${
                  active
                    ? 'bg-white/6 text-[#D2FF00]'
                    : 'text-[#D1D5DB] hover:bg-white/4 hover:text-white'
                }`}
              >
                <span>{label}</span>
                {active && <span className="text-xs font-mono text-[#D2FF00]">Active</span>}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
