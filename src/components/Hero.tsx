import { motion } from 'motion/react';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  onDiscoverProducts: () => void;
  onContactClick: () => void;
}

export function Hero({ onDiscoverProducts, onContactClick }: HeroProps) {
  return (
    <section
      id="accueil"
      className="relative flex min-h-[88vh] items-end overflow-hidden bg-[#081C14] pt-28 pb-16 sm:pb-24 lg:min-h-[92vh] lg:items-center lg:pt-24 lg:pb-20"
    >
      {/* Full-bleed immersive agricultural & industrial landscape */}
      <div className="absolute inset-0">
        <ResilientImage
          src={HERO_IMAGE}
          alt="Cultures agricoles verdoyantes et infrastructure agro-industrielle GREENLAND au lever du jour"
          className="h-full w-full object-cover object-center"
          fallbackTitle="GREENLAND Agroalimentaire"
          priority
        />
        {/* Measured scrim guaranteeing >= 4.5:1 text contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#061811]/92 via-[#0A261B]/78 to-[#0E2F23]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#061811]/85 via-transparent to-[#061811]/35"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8"
          >
            {/* Unboxed metadata line with typographic separator */}
            <div className="mb-5 flex flex-wrap items-center gap-2.5 text-xs font-medium tracking-wider text-[#D6EBD9] uppercase">
              <span>Agroalimentaire</span>
              <span aria-hidden="true" className="text-[#C9A45C]">
                ·
              </span>
              <span>Transformation agricole</span>
              <span aria-hidden="true" className="text-[#C9A45C]">
                ·
              </span>
              <span>Développement industriel</span>
            </div>

            {/* Prominent brand title & memorable slogan */}
            <h1
              className="font-display text-balance font-semibold tracking-tight text-white"
              style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.35rem)', lineHeight: 1.06 }}
            >
              GREENLAND
            </h1>

            <p
              className="mt-4 max-w-3xl font-display text-balance font-medium italic text-[#D6EBD9]"
              style={{ fontSize: 'clamp(1.35rem, 2.4vw, 2.05rem)', lineHeight: 1.28 }}
            >
              « De la richesse de la terre à la qualité de nos produits. »
            </p>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              Entreprise agroalimentaire engagée dans la commercialisation, la valorisation et la
              transformation industrielle des ressources agricoles. Du manioc transformé aux épices
              et préparations alimentaires, Greenland bâtit des gammes exigeantes tournées vers
              l’avenir.
            </p>

            {/* Primary CTA + Secondary action */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onDiscoverProducts}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-[#D6EBD9] px-6 py-3 text-sm font-semibold text-[#081C14] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Découvrir nos produits</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onContactClick}
                className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/35 bg-[#081C14]/35 px-6 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 backdrop-blur-sm transition-colors duration-150 hover:border-white/70 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Nous contacter</span>
                <ArrowDownRight className="h-4 w-4 text-[#C9A45C]" aria-hidden="true" />
              </button>
            </div>
          </motion.div>

          {/* Architectural botanical index panel on desktop */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="hidden lg:col-span-4 lg:block"
          >
            <div className="rounded-xl border border-white/15 bg-[#081C14]/65 p-7 backdrop-blur-md">
              <p className="text-xs font-medium tracking-wider text-[#C9A45C] uppercase">
                Pôles d’activités
              </p>
              <div className="mt-5 divide-y divide-white/12">
                <div className="pb-4">
                  <span className="text-xs font-medium text-[#86CFA0]">01 · Filière agricole</span>
                  <p className="mt-1 text-sm font-medium text-white">
                    Transformation et valorisation du manioc
                  </p>
                </div>
                <div className="py-4">
                  <span className="text-xs font-medium text-[#86CFA0]">
                    02 · Art culinaire & épices
                  </span>
                  <p className="mt-1 text-sm font-medium text-white">
                    Assaisonnements pour poulets, poissons & préparations alimentaires
                  </p>
                </div>
                <div className="pt-4">
                  <span className="text-xs font-medium text-[#86CFA0]">
                    03 · Ambition industrielle
                  </span>
                  <p className="mt-1 text-sm font-medium text-white">
                    Et bien d’autres gammes et activités à venir
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
