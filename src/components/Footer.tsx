import { BRAND_LOGO, BRAND_NAME, BRAND_SHORT_NAME, CONTACT_INFO } from '../data/greenlandContent';

export function Footer() {
  return (
    <footer className="border-t border-[#0E2F23]/12 bg-[#EDF2EC] text-[#0E2F23]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand column with transparent logo + dark forest-green brand title */}
          <div className="md:col-span-5">
            <a
              href="#accueil"
              aria-label={`${BRAND_NAME} — Retour en haut de page`}
              className="inline-flex flex-wrap items-center gap-3.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E5E42]"
            >
              <img
                src={BRAND_LOGO}
                alt={`Logo ${BRAND_NAME}`}
                className="h-16 w-auto object-contain drop-shadow-[0_3px_8px_rgba(14,47,35,0.1)] sm:h-20"
              />
              <span
                aria-hidden="true"
                className="hidden h-9 w-px bg-[#0E2F23]/20 sm:inline-block"
              />
              <span className="font-display text-xl font-bold tracking-tight text-[#0E2F23] sm:text-2xl">
                {BRAND_NAME}
              </span>
            </a>
            <p className="mt-4 max-w-sm font-display text-base font-medium italic tracking-[0.01em] text-[#1E5E42]">
              « Valoriser nos ressources naturelles, transformer l’avenir. »
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#2C473A]">
              Coopérative et entreprise agroalimentaire spécialisée dans la commercialisation, la
              valorisation et la transformation industrielle des produits agricoles.
            </p>
          </div>

          {/* Navigation links */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-wider text-[#1E5E42] uppercase">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#2C473A]">
              <li>
                <a href="#accueil" className="transition-colors hover:text-[#0E2F23]">
                  Accueil
                </a>
              </li>
              <li>
                <a href="#apropos" className="transition-colors hover:text-[#0E2F23]">
                  À propos de {BRAND_SHORT_NAME}
                </a>
              </li>
              <li>
                <a href="#activites" className="transition-colors hover:text-[#0E2F23]">
                  Nos activités
                </a>
              </li>
              <li>
                <a href="#produits" className="transition-colors hover:text-[#0E2F23]">
                  Nos produits
                </a>
              </li>
              <li>
                <a href="#engagement" className="transition-colors hover:text-[#0E2F23]">
                  Notre engagement qualité
                </a>
              </li>
              <li>
                <a href="#perspectives" className="transition-colors hover:text-[#0E2F23]">
                  Perspectives de développement
                </a>
              </li>
            </ul>
          </div>

          {/* Product ranges & contact */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold tracking-wider text-[#1E5E42] uppercase">
              Coordonnées
            </p>
            <div className="mt-4 space-y-3 text-sm text-[#2C473A]">
              <p>
                E-mail :{' '}
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="font-semibold text-[#0E2F23] underline decoration-[#1E5E42]/40 underline-offset-4 transition-colors hover:text-[#1E5E42]"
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
                      className="font-semibold text-[#0E2F23] underline decoration-[#1E5E42]/40 underline-offset-4 transition-colors hover:text-[#1E5E42]"
                    >
                      {phone}
                    </a>
                  </span>
                ))}
              </p>
              <p className="pt-2 text-xs leading-relaxed text-[#4B6659]">
                Gammes : Manioc et produits dérivés · Épices pour poulets · Épices pour poissons ·
                Autres préparations · Et bien d’autres produits à découvrir
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Deep forest-green bottom anchor strip */}
      <div className="bg-[#081C14] py-5 text-white/75">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 text-xs sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {BRAND_NAME}. Tous droits réservés.
          </p>
          <p className="text-[#D6EBD9]/80">
            Transformation, valorisation agricole et préparations alimentaires
          </p>
        </div>
      </div>
    </footer>
  );
}
