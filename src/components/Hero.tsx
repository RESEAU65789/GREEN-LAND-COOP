import { motion } from 'motion/react';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME, HERO_COMPOSITE_IMAGE } from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  onDiscoverProducts: () => void;
  onContactClick: () => void;
}

export function Hero({ onDiscoverProducts, onContactClick }: HeroProps) {
  return (
    <section
      id="accueil"
      className="relative overflow-hidden bg-[#081C14] pt-[76px]"
    >
      {/* =========================================================
          MOBILE & TABLET HERO (< lg): Large logo beside farmers
          with ultra-subtle faded green-sage halo
         ========================================================= */}
      <div className="lg:hidden">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#081C14]">
          <ResilientImage
            src={HERO_COMPOSITE_IMAGE}
            alt="Cultivateur et cultivatrice de GREEN HAND COOP CA devant les plantations de manioc et l'unité agro-industrielle"
            className="h-full w-full object-cover object-right"
            fallbackTitle={BRAND_NAME}
            priority
          />

          {/* Very light low-opacity green gradient fade keeping scene bright */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0E2F23]/35 via-[#1E5E42]/12 to-transparent"
          />

          {/* Extra-large logo + slogan in the open left plantation space beside the farmers */}
          <div className="pointer-events-none absolute top-1/2 left-1 z-10 flex max-w-[52%] -translate-y-1/2 flex-col items-center text-center sm:left-4">
            <div className="rounded-full bg-[radial-gradient(ellipse_at_center,rgba(214,235,217,0.42)_0%,rgba(214,235,217,0.16)_50%,transparent_76%)] p-2 sm:p-4">
              <img
                src={BRAND_LOGO}
                alt={`Logo ${BRAND_NAME}`}
                className="h-28 w-auto object-contain drop-shadow-[0_6px_14px_rgba(6,24,17,0.35)] sm:h-36"
              />
            </div>
            <p className="mt-1 font-display text-xs font-semibold italic tracking-[0.015em] text-white drop-shadow-[0_2px_10px_rgba(6,24,17,0.95)] sm:text-sm">
              « Cultiver l’excellence, bâtir l’avenir agricole. »
            </p>
          </div>

          {/* Bottom-only fade into the text block below */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#081C14] via-[#0E2F23]/45 to-transparent"
          />
          {/* Organic top edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden leading-none"
          >
            <svg viewBox="0 0 1440 28" preserveAspectRatio="none" className="h-3.5 w-full text-[#F6F7F3]">
              <path
                fill="currentColor"
                d="M0,0 L1440,0 L1440,12 C1320,24 1210,6 1080,15 C940,25 820,4 690,14 C560,24 410,8 280,17 C160,25 70,10 0,16 Z"
              />
            </svg>
          </div>
        </div>

        {/* Mobile text presentation block */}
        <div className="relative z-10 px-4 pt-3 pb-20 sm:px-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-medium tracking-wider text-[#CBE86B] uppercase">
            <span>Agroalimentaire</span>
            <span aria-hidden="true" className="text-[#C9A45C]">
              ·
            </span>
            <span>Transformation agricole</span>
            <span aria-hidden="true" className="text-[#C9A45C]">
              ·
            </span>
            <span>Coopérative</span>
          </div>

          <h1
            className="font-display text-balance font-semibold tracking-tight text-white"
            style={{ fontSize: 'clamp(2.1rem, 7vw, 3rem)', lineHeight: 1.08 }}
          >
            {BRAND_NAME}
          </h1>

          <p className="mt-3 font-display text-lg font-medium italic leading-snug tracking-[0.01em] text-[#D6EBD9] sm:text-xl">
            « Valoriser nos ressources naturelles, transformer l’avenir. »
          </p>

          <p className="mt-4 text-sm leading-relaxed text-white/88 sm:text-base">
            Coopérative et entreprise agroalimentaire engagée dans la commercialisation, la
            valorisation et la transformation industrielle des ressources agricoles. Du manioc
            transformé aux épices et préparations alimentaires, Green Hand COOP CA bâtit des gammes
            exigeantes tournées vers l’avenir.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onDiscoverProducts}
              className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-[#CBE86B] py-2 pr-2 pl-5 text-sm font-semibold text-[#081C14] whitespace-nowrap shrink-0 transition-colors hover:bg-[#DDF490]"
            >
              <span>Découvrir nos produits</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#081C14] text-white">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={onContactClick}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/35 bg-[#0E2F23]/60 px-5 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:border-white/75"
            >
              <span>Nous contacter</span>
              <ArrowDownRight className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================
          DESKTOP HERO (lg+): Extra-large centered logo in the
          middle of the plantations beside the farmers, with a
          light, airy low-opacity faded green backdrop
         ========================================================= */}
      <div className="relative hidden min-h-[84vh] items-center py-20 lg:flex xl:min-h-[88vh]">
        <div className="absolute inset-0">
          <ResilientImage
            src={HERO_COMPOSITE_IMAGE}
            alt="Cultivateur et cultivatrice de GREEN HAND COOP CA devant les plantations de manioc et l'unité agro-industrielle"
            className="h-full w-full object-cover object-[95%_20%] xl:object-[center_20%]"
            fallbackTitle={BRAND_NAME}
            priority
          />
          {/* Left-focused text contrast scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#061811]/90 via-[#0A261B]/58 via-36% to-transparent"
          />
          {/* Very light, low-opacity green atmospheric fade so the scene stays bright & luminous */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-[#1E5E42]/18 via-[#164433]/8 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#081C14]/72 via-[#0E2F23]/22 to-transparent"
          />
        </div>

        {/* Organic sculpted top transition */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden leading-none"
        >
          <svg
            viewBox="0 0 1440 28"
            preserveAspectRatio="none"
            className="h-5 w-full text-[#F6F7F3]"
          >
            <path
              fill="currentColor"
              d="M0,0 L1440,0 L1440,12 C1320,24 1210,6 1080,15 C940,25 820,4 690,14 C560,24 410,8 280,17 C160,25 70,10 0,16 Z"
            />
          </svg>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-8">
          <div className="grid items-center gap-4 lg:grid-cols-12">
            {/* Left column: Hero headline, slogan, intro & CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-4 lg:py-4"
            >
              <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium tracking-wider text-[#CBE86B] uppercase">
                <span>Agroalimentaire</span>
                <span aria-hidden="true" className="text-[#C9A45C]">
                  ·
                </span>
                <span>Transformation</span>
                <span aria-hidden="true" className="text-[#C9A45C]">
                  ·
                </span>
                <span>Coopérative</span>
              </div>

              <h1
                className="font-display text-balance font-semibold tracking-tight text-white"
                style={{ fontSize: 'clamp(2.2rem, 3.4vw, 3.4rem)', lineHeight: 1.06 }}
              >
                {BRAND_NAME}
              </h1>

              <p
                className="mt-4 max-w-sm font-display font-medium italic tracking-[0.01em] text-[#D6EBD9]"
                style={{ fontSize: 'clamp(1.2rem, 1.65vw, 1.55rem)', lineHeight: 1.32 }}
              >
                « Valoriser nos ressources naturelles, transformer l’avenir. »
              </p>

              <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/90 xl:text-base">
                Coopérative et entreprise agroalimentaire engagée dans la commercialisation, la
                valorisation et la transformation industrielle des ressources agricoles. Du manioc
                transformé aux épices et préparations alimentaires, Green Hand COOP CA bâtit des
                gammes exigeantes tournées vers l’avenir.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onDiscoverProducts}
                  className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#CBE86B] py-2 pr-2 pl-5 text-sm font-semibold text-[#081C14] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#DDF490] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Découvrir nos produits</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#081C14] text-white transition-transform duration-150 group-hover:translate-x-0.5">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onContactClick}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/35 bg-[#081C14]/40 px-5 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 backdrop-blur-sm transition-colors duration-150 hover:border-white/75 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Nous contacter</span>
                  <ArrowDownRight className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
                </button>
              </div>
            </motion.div>

            {/* Center middle space: Very large plaque-sized logo + slogan right beside the farmers */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center justify-center text-center lg:col-span-4 lg:-translate-x-4 xl:-translate-x-6"
            >
              <div className="relative flex items-center justify-center rounded-full bg-[radial-gradient(ellipse_at_center,rgba(214,235,217,0.46)_0%,rgba(134,207,160,0.18)_48%,transparent_75%)] px-8 pt-6 pb-3">
                <img
                  src={BRAND_LOGO}
                  alt={`Emblème officiel ${BRAND_NAME} — Let's grow...`}
                  className="h-56 w-auto max-w-none object-contain drop-shadow-[0_10px_24px_rgba(6,24,17,0.38)] xl:h-68"
                />
              </div>

              <div className="mt-1 flex flex-col items-center">
                <span aria-hidden="true" className="mb-2.5 h-[2px] w-14 bg-[#CBE86B]" />
                <p className="font-display text-lg font-semibold italic tracking-[0.015em] text-white drop-shadow-[0_3px_12px_rgba(6,24,17,0.95)] xl:text-xl">
                  « Cultiver l’excellence, bâtir l’avenir agricole. »
                </p>
              </div>
            </motion.div>

            {/* Right space: Open for both smiling farmers */}
            <div className="lg:col-span-4" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
