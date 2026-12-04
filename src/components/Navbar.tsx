import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME } from '../data/greenlandContent';

interface NavbarProps {
  onNavigateContact: () => void;
}

const NAV_LINKS = [
  { href: '#apropos', label: 'À propos' },
  { href: '#activites', label: 'Activités' },
  { href: '#produits', label: 'Produits' },
  { href: '#processus', label: 'Processus' },
  { href: '#galerie', label: 'Galerie' },
];

export function Navbar({ onNavigateContact }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleMobileLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-200 ${
        scrolled
          ? 'border-[#0E3F1E]/12 bg-white/97 shadow-sm backdrop-blur-md'
          : 'border-[#0E3F1E]/8 bg-[#F4F7EF]/92 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Transparent logo + dark forest-green brand title */}
        <a
          href="#accueil"
          aria-label={`${BRAND_NAME} — Retour à l'accueil`}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59A92C]"
        >
          <img
            src={BRAND_LOGO}
            alt={`Logo ${BRAND_NAME}`}
            className="h-11 w-auto object-contain drop-shadow-[0_2px_4px_rgba(14,63,30,0.08)] sm:h-12"
          />
          <span
            aria-hidden="true"
            className="hidden h-6 w-px bg-[#0E3F1E]/20 sm:inline-block"
          />
          <span className="font-display text-base font-bold tracking-tight text-[#0E3F1E] sm:text-lg xl:text-xl">
            {BRAND_NAME}
          </span>
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-1 text-sm font-semibold text-[#1E3D2A] whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#59A92C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59A92C]"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-[#59A92C] transition-transform duration-200 group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Agrigo-inspired fresh meadow-green CTA button + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateContact}
            className="group hidden min-h-10 items-center gap-2 rounded-xl bg-[#59A92C] py-1.5 pr-1.5 pl-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#498E22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E3F1E] sm:inline-flex"
          >
            <span>Nous contacter</span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0E3F1E] text-white transition-transform duration-150 group-hover:translate-x-0.5">
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#0E3F1E] transition-colors hover:bg-[#0E3F1E]/6 lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E3F1E]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[#0E3F1E]/10 bg-white px-4 py-5 shadow-lg lg:hidden"
        >
          <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleMobileLinkClick}
                className="flex min-h-11 items-center rounded-xl px-3 text-base font-semibold text-[#0E3F1E] transition-colors hover:bg-[#F4F7EF]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateContact();
              }}
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#59A92C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#498E22]"
            >
              <span>Nous contacter</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
