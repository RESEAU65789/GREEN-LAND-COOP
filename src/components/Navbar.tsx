import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME } from '../data/greenlandContent';

interface NavbarProps {
  onNavigateContact: () => void;
}

const NAV_LINKS = [
  { href: '#apropos', label: 'À propos' },
  { href: '#activites', label: 'Activités' },
  { href: '#produits', label: 'Produits' },
  { href: '#engagement', label: 'Engagement' },
  { href: '#perspectives', label: 'Perspectives' },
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
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-[#0E2F23]/12 bg-[#F6F7F3]/98 shadow-xs backdrop-blur-md'
          : 'border-[#0E2F23]/8 bg-[#F6F7F3]/92 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Transparent logo + dark forest-green brand title on one clean line */}
        <a
          href="#accueil"
          aria-label={`${BRAND_NAME} — Retour à l'accueil`}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E5E42]"
        >
          <img
            src={BRAND_LOGO}
            alt={`Logo ${BRAND_NAME}`}
            className="h-11 w-auto object-contain drop-shadow-[0_2px_4px_rgba(14,47,35,0.08)] sm:h-12"
          />
          <span
            aria-hidden="true"
            className="hidden h-6 w-px bg-[#0E2F23]/20 sm:inline-block"
          />
          <span className="font-display text-base font-bold tracking-tight text-[#0E2F23] sm:text-lg xl:text-xl">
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
              className="group relative py-1 text-sm font-medium text-[#1E3B2E] whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0E2F23] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E5E42]"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[#1E5E42] transition-transform duration-200 group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA button + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateContact}
            className="hidden min-h-10 items-center justify-center rounded-lg bg-[#0E2F23] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#1E5E42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2F23] sm:inline-flex"
          >
            Nous contacter
          </button>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#0E2F23] transition-colors hover:bg-[#0E2F23]/6 lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E2F23]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[#0E2F23]/10 bg-[#F6F7F3] px-4 py-5 shadow-lg lg:hidden"
        >
          <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleMobileLinkClick}
                className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-[#0E2F23] transition-colors hover:bg-[#EDF2EC]"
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
              className="mt-3 flex min-h-11 w-full items-center justify-center rounded-lg bg-[#0E2F23] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E5E42]"
            >
              Nous contacter
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
