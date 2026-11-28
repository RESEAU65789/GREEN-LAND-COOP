import { CONTACT_INFO } from '../data/greenlandContent';

export function Footer() {
  return (
    <footer className="bg-[#081C14] py-14 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/12 pb-12 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-5">
            <a
              href="#accueil"
              className="font-display text-2xl font-semibold tracking-tight text-white"
            >
              GREENLAND
            </a>
            <p className="mt-3 max-w-sm font-display text-base italic text-[#D6EBD9]">
              « De la richesse de la terre à la qualité de nos produits. »
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
              Entreprise agroalimentaire spécialisée dans la commercialisation, la valorisation et
              la transformation industrielle des produits agricoles.
            </p>
          </div>

          {/* Navigation links */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-wider text-[#C9A45C] uppercase">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <a href="#accueil" className="transition-colors hover:text-[#D6EBD9]">
                  Accueil
                </a>
              </li>
              <li>
                <a href="#apropos" className="transition-colors hover:text-[#D6EBD9]">
                  À propos de Greenland
                </a>
              </li>
              <li>
                <a href="#activites" className="transition-colors hover:text-[#D6EBD9]">
                  Nos activités
                </a>
              </li>
              <li>
                <a href="#produits" className="transition-colors hover:text-[#D6EBD9]">
                  Nos produits
                </a>
              </li>
              <li>
                <a href="#engagement" className="transition-colors hover:text-[#D6EBD9]">
                  Notre engagement qualité
                </a>
              </li>
              <li>
                <a href="#perspectives" className="transition-colors hover:text-[#D6EBD9]">
                  Perspectives de développement
                </a>
              </li>
            </ul>
          </div>

          {/* Product ranges & contact */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold tracking-wider text-[#C9A45C] uppercase">
              Coordonnées
            </p>
            <div className="mt-4 space-y-3 text-sm text-white/80">
              <p>
                E-mail :{' '}
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#D6EBD9]"
                >
                  {CONTACT_INFO.email}
                </a>
              </p>
              <p>Téléphone : {CONTACT_INFO.phoneLabel}</p>
              <p className="pt-2 text-xs leading-relaxed text-white/60">
                Gammes : Manioc et produits dérivés · Épices pour poulets · Épices pour poissons ·
                Autres préparations · Et bien d’autres produits à découvrir
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} GREENLAND. Tous droits réservés.</p>
          <p>Transformation, valorisation agricole et préparations alimentaires</p>
        </div>
      </div>
    </footer>
  );
}
