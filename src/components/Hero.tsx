import { motion } from 'motion/react';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME, HERO_IMAGE } from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  onDiscoverProducts: () => void;
  onContactClick: () => void;
}

export function Hero({ onDiscoverProducts, onContactClick }: HeroProps) {
  return (
    <section
      id="accueil"
      className="relative flex min-h-[86vh] items-end overflow-hidden bg-[#081C14] pt-28 pb-16 sm:pb-24 lg:min-h-[92vh] lg:items-center lg:pt-32 lg:pb-20"
    >
      {/* Full-bleed immersive African agricultural & cooperative landscape */}
      <div className="absolute inset-0">
        <ResilientImage
          src={HERO_IMAGE}
          alt="Plantation agricole verdoyante et unité agro-industrielle GREEN HAND COOP CA en Afrique"
          className="h-full w-full object-cover object-center"
          fallbackTitle={BRAND_NAME}
          priority
        />
        {/* Measured scrim guaranteeing >= 4.5:1 text contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#061811]/92 via-[#0A261B]/76 to-[#0E2F23]/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#061811]/85 via-transparent to-[#061811]/25"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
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
              style={{ fontSize: 'clamp(2.35rem, 4.8vw, 4.1rem)', lineHeight: 1.06 }}
            >
              {BRAND_NAME}
            </h1>

            <p
              className="mt-4 max-w-3xl font-display text-balance font-medium italic text-[#D6EBD9]"
              style={{ fontSize: 'clamp(1.35rem, 2.4vw, 2.05rem)', lineHeight: 1.28 }}
            >
              « De la richesse de la terre à la qualité de nos produits. »
            </p>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/88 sm:text-lg">
              Coopérative et entreprise agroalimentaire engagée dans la commercialisation, la
              valorisation et la transformation industrielle des ressources agricoles. Du manioc
              transformé aux épices et préparations alimentaires, Green Hand COOP CA bâtit des gammes
              exigeantes tournées vers l’avenir.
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

          {/* Unified ivory-botanical card where the transparent logo blends naturally with zero inner box */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4"
          >
            <div className="rounded-xl border border-[#0E2F23]/12 bg-[#F6F7F3]/95 p-7 text-[#0E2F23] shadow-xl backdrop-blur-md">
              <div className="flex justify-center border-b border-[#0E2F23]/10 pb-6">
                <img
                  src={BRAND_LOGO}
                  alt="Emblème officiel Green Hand COOP CA — Let's grow..."
                  className="h-28 w-auto object-contain drop-shadow-[0_3px_8px_rgba(14,47,35,0.12)]"
                />
              </div>

              <p className="mt-5 text-xs font-semibold tracking-wider text-[#1E5E42] uppercase">
                Pôles d’activités
              </p>
              <div className="mt-4 divide-y divide-[#0E2F23]/10">
                <div className="pb-3.5">
                  <span className="text-xs font-semibold text-[#B8924A]">
                    01 · Filière agricole
                  </span>
                  <p className="mt-1 text-sm font-medium text-[#0E2F23]">
                    Transformation et valorisation du manioc
                  </p>
                </div>
                <div className="py-3.5">
                  <span className="text-xs font-semibold text-[#B8924A]">
                    02 · Art culinaire & épices
                  </span>
                  <p className="mt-1 text-sm font-medium text-[#0E2F23]">
                    Assaisonnements pour poulets, poissons & préparations alimentaires
                  </p>
                </div>
                <div className="pt-3.5">
                  <span className="text-xs font-semibold text-[#B8924A]">
                    03 · Ambition industrielle
                  </span>
                  <p className="mt-1 text-sm font-medium text-[#0E2F23]">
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
