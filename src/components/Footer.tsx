import { BRAND_LOGO, BRAND_NAME, CONTACT_INFO } from '../data/greenlandContent';

interface FooterProps {
  onOpenInternalChat: () => void;
}

export function Footer({ onOpenInternalChat }: FooterProps) {
  return (
    <footer className="border-t border-[#0E3F1E]/15 bg-gradient-to-b from-[#E3EEDD] to-[#D8E7CE] text-[#0E3F1E]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand column with transparent logo + dark forest-green brand title */}
          <div className="md:col-span-5">
            <a
              href="#accueil"
              aria-label={`${BRAND_NAME} — Retour en haut de page`}
              className="inline-flex flex-wrap items-center gap-3.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59A92C]"
            >
              <img
                src={BRAND_LOGO}
                alt={`Logo ${BRAND_NAME}`}
                className="h-16 w-auto object-contain drop-shadow-[0_3px_8px_rgba(14,63,30,0.1)] sm:h-20"
              />
              <span
                aria-hidden="true"
                className="hidden h-9 w-px bg-[#0E3F1E]/20 sm:inline-block"
              />
              <span className="font-display text-xl font-bold tracking-tight text-[#0E3F1E] sm:text-2xl">
                {BRAND_NAME}
              </span>
            </a>
            <p className="mt-4 max-w-sm font-display text-base font-medium italic tracking-[0.01em] text-[#498E22]">
              « Le manioc, nos cultures vivrières et notre élevage au service du terroir. »
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#2C473A]">
              Entreprise et coopérative spécialisée dans la production agricole — avec le manioc en
              activité principale — le plantain, le maïs, l’élevage de poulets et la transformation
              agroalimentaire.
            </p>
          </div>

          {/* Navigation links */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-wider text-[#59A92C] uppercase">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#2C473A]">
              <li>
                <a href="#accueil" className="transition-colors hover:text-[#0E3F1E]">
                  Accueil
                </a>
              </li>
              <li>
                <a href="#apropos" className="transition-colors hover:text-[#0E3F1E]">
                  Manioc, cultures & élevage
                </a>
              </li>
              <li>
                <a href="#epices" className="transition-colors hover:text-[#0E3F1E]">
                  Nos épices en bocal (80 g)
                </a>
              </li>
              <li>
                <a href="#galerie" className="transition-colors hover:text-[#0E3F1E]">
                  Galerie terrain & vidéos
                </a>
              </li>
              <li>
                <a href="#contact" className="transition-colors hover:text-[#0E3F1E]">
                  Contact & informations
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenInternalChat}
                  className="text-left transition-colors hover:text-[#0E3F1E]"
                >
                  Messagerie professionnelle
                </button>
              </li>
            </ul>
          </div>

          {/* Contact info */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold tracking-wider text-[#59A92C] uppercase">
              Coordonnées
            </p>
            <div className="mt-4 space-y-3 text-sm text-[#2C473A]">
              <p>
                E-mail :{' '}
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="font-semibold text-[#0E3F1E] underline decoration-[#59A92C]/50 underline-offset-4 transition-colors hover:text-[#59A92C]"
                >
                  {CONTACT_INFO.email}
                </a>
              </p>
              <p className="tabular-nums">
                Téléphone :{' '}
                {CONTACT_INFO.phones.map((phone, index) => (
                  <span key={phone}>
                    {index > 0 && ' / '}
                    <a
                      href={`tel:${phone.replace(/\s+/g, '')}`}
                      className="font-semibold text-[#0E3F1E] underline decoration-[#59A92C]/50 underline-offset-4 transition-colors hover:text-[#59A92C]"
                    >
                      {phone}
                    </a>
                  </span>
                ))}
              </p>
              <p className="pt-2 text-xs leading-relaxed text-[#4B6659]">
                Épices en bocal (80 g) : Poulet Prestige · Poisson Royal · Boeuf Soleil
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Deep agricultural forest bottom anchor strip */}
      <div className="bg-[#082312] py-5 text-white/75">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 text-xs sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {BRAND_NAME}. Tous droits réservés.
          </p>
          <p className="text-[#EDF3E8]/80">
            Production agricole (manioc, plantain, maïs), élevage de poulets et transformation
          </p>
        </div>
      </div>
    </footer>
  );
}
