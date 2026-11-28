import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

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
      setScrolled(window.scrollY > 36);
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
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-[#0E2F23]/10 bg-[#F6F7F3]/95 backdrop-blur-md'
          : 'border-b border-white/15 bg-[#081C14]/55 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        {/* Zone 1: Single clean wordmark */}
        <a
          href="#accueil"
          className={`font-display text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E5E42] ${
            scrolled ? 'text-[#0E2F23]' : 'text-white'
          }`}
        >
          GREENLAND
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`group relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E5E42] ${
                scrolled
                  ? 'text-[#1E3B2E] hover:text-[#0E2F23]'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              {link.label}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 transition-transform duration-200 group-hover:scale-x-100 ${
                  scrolled ? 'bg-[#1E5E42]' : 'bg-[#D6EBD9]'
                }`}
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA button + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateContact}
            className={`hidden min-h-10 items-center justify-center rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 sm:inline-flex ${
              scrolled
                ? 'bg-[#0E2F23] text-white hover:bg-[#1E5E42] focus-visible:outline-[#0E2F23]'
                : 'bg-[#D6EBD9] text-[#081C14] hover:bg-white focus-visible:outline-white'
            }`}
          >
            Nous contacter
          </button>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-lg transition-colors md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 ${
              scrolled
                ? 'text-[#0E2F23] hover:bg-[#0E2F23]/5 focus-visible:outline-[#0E2F23]'
                : 'text-white hover:bg-white/10 focus-visible:outline-white'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[#0E2F23]/10 bg-[#F6F7F3] px-4 py-5 shadow-lg md:hidden"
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
              className="mt-3 flex min-h-11 w-full items-center justify-center rounded-lg bg-[#0E2F23] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E5E42]"
            >
              Nous contacter
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
