import { motion } from 'motion/react';
import { ArrowDownRight, ArrowRight, Sprout } from 'lucide-react';
import { BRAND_LOGO, BRAND_NAME, HERO_COMPOSITE_IMAGE } from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  onDiscoverProducts: () => void;
  onContactClick: () => void;
}

export function Hero({ onDiscoverProducts, onContactClick }: HeroProps) {
  const scrollToProcess = () => {
    const el = document.getElementById('processus');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="accueil"
      className="relative overflow-hidden bg-[#0A3117] pt-[76px]"
    >
      {/* =========================================================
          MOBILE & TABLET HERO (< lg)
         ========================================================= */}
      <div className="lg:hidden">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A3117]">
          <ResilientImage
            src={HERO_COMPOSITE_IMAGE}
            alt="Cultivateur et cultivatrice de GREEN HAND COOP CA devant les plantations de manioc et l'unité agro-industrielle"
            className="h-full w-full object-cover object-right"
            fallbackTitle={BRAND_NAME}
            priority
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0E3F1E]/40 via-[#59A92C]/12 to-transparent"
          />

          {/* Large logo + slogan in the open left plantation space beside the farmers */}
          <div className="pointer-events-none absolute top-1/2 left-1 z-10 flex max-w-[52%] -translate-y-1/2 flex-col items-center text-center sm:left-4">
            <div className="rounded-full bg-[radial-gradient(ellipse_at_center,rgba(237,243,232,0.5)_0%,rgba(214,235,217,0.18)_50%,transparent_76%)] p-2 sm:p-4">
              <img
                src={BRAND_LOGO}
                alt={`Logo ${BRAND_NAME}`}
                className="h-28 w-auto object-contain drop-shadow-[0_6px_14px_rgba(8,35,18,0.35)] sm:h-36"
              />
            </div>
            <p className="mt-1 font-display text-xs font-semibold italic tracking-[0.015em] text-white drop-shadow-[0_2px_10px_rgba(8,35,18,0.95)] sm:text-sm">
              « Cultiver l’excellence, bâtir l’avenir agricole. »
            </p>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A3117] via-[#0E3F1E]/45 to-transparent"
          />
        </div>

        {/* Mobile text block */}
        <div className="relative z-10 px-4 pt-4 pb-20 sm:px-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-wider text-[#CBE86B] uppercase">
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
            className="font-display text-balance font-bold tracking-tight text-white"
            style={{ fontSize: 'clamp(2.1rem, 7vw, 3rem)', lineHeight: 1.08 }}
          >
            {BRAND_NAME}
          </h1>

          <p className="mt-3 font-display text-lg font-medium italic leading-snug tracking-[0.01em] text-[#EDF3E8] sm:text-xl">
            « Valoriser nos ressources naturelles, transformer l’avenir. »
          </p>

          <p className="mt-4 text-sm leading-relaxed text-white/90 sm:text-base">
            Coopérative et entreprise agroalimentaire engagée dans la commercialisation, la
            valorisation et la transformation industrielle des ressources agricoles. Du manioc
            transformé aux épices et préparations alimentaires, Green Hand COOP CA bâtit des gammes
            exigeantes tournées vers l’avenir.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onDiscoverProducts}
              className="group inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-[#59A92C] py-2 pr-2 pl-5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#498E22]"
            >
              <span>Découvrir nos produits</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#082312] text-white">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={onContactClick}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/35 bg-[#0E3F1E]/70 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:border-white/75"
            >
              <span>Nous contacter</span>
              <ArrowDownRight className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================
          DESKTOP HERO (lg+): Agrigo + Crop Matrix layered green
          atmosphere with center logo, slogan, and unobstructed duo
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
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#082612]/94 via-[#0E3F1E]/66 via-38% to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-[#59A92C]/14 via-[#0E3F1E]/10 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0A3117]/85 via-[#0E3F1E]/28 to-transparent"
          />
          {/* Subtle architectural botanical horizon arcs */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 600"
            className="pointer-events-none absolute -top-24 -left-24 h-[460px] w-[460px] text-[#CBE86B]/7"
            fill="none"
          >
            <circle cx="300" cy="300" r="220" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="300" cy="300" r="275" stroke="currentColor" strokeWidth="1" />
          </svg>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-8">
          <div className="grid items-center gap-4 lg:grid-cols-12">
            {/* Left column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-4 lg:py-4"
            >
              <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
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
                className="font-display text-balance font-bold tracking-tight text-white"
                style={{ fontSize: 'clamp(2.3rem, 3.6vw, 3.55rem)', lineHeight: 1.06 }}
              >
                {BRAND_NAME}
              </h1>

              <p
                className="mt-4 max-w-sm font-display font-medium italic tracking-[0.01em] text-[#EDF3E8]"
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
                  className="group inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#59A92C] py-2 pr-2 pl-5 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-md transition-colors duration-150 hover:bg-[#498E22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Découvrir nos produits</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#082312] text-white transition-transform duration-150 group-hover:translate-x-0.5">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onContactClick}
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/40 bg-[#0A3117]/55 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 backdrop-blur-sm transition-colors duration-150 hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Nous contacter</span>
                  <ArrowDownRight className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
                </button>
              </div>
            </motion.div>

            {/* Center middle space: Very large plaque-sized logo + slogan beside the farmers */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center justify-center text-center lg:col-span-4 lg:-translate-x-4 xl:-translate-x-6"
            >
              <div className="relative flex items-center justify-center rounded-full bg-[radial-gradient(ellipse_at_center,rgba(237,243,232,0.48)_0%,rgba(134,207,160,0.18)_48%,transparent_75%)] px-8 pt-6 pb-3">
                <img
                  src={BRAND_LOGO}
                  alt={`Emblème officiel ${BRAND_NAME} — Let's grow...`}
                  className="h-56 w-auto max-w-none object-contain drop-shadow-[0_10px_24px_rgba(8,35,18,0.38)] xl:h-68"
                />
              </div>

              <div className="mt-1 flex flex-col items-center">
                <span aria-hidden="true" className="mb-2.5 h-[2px] w-14 bg-[#CBE86B]" />
                <p className="font-display text-lg font-semibold italic tracking-[0.015em] text-white drop-shadow-[0_3px_12px_rgba(8,35,18,0.95)] xl:text-xl">
                  « Cultiver l’excellence, bâtir l’avenir agricole. »
                </p>
              </div>
            </motion.div>

            {/* Right column: Unobstructed space for the two farmers + low bottom editorial callout */}
            <div className="relative flex min-h-[380px] flex-col justify-end lg:col-span-4 xl:min-h-[430px]">
              <motion.button
                type="button"
                onClick={scrollToProcess}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="group ml-auto flex max-w-[270px] items-center gap-3.5 rounded-2xl border border-white/25 bg-[#F4F7EF]/95 p-3.5 text-left text-[#0E3F1E] shadow-lg backdrop-blur-md transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#59A92C] text-white">
                  <Sprout className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold tracking-wider text-[#59A92C] uppercase">
                    Chaîne de valeur
                  </span>
                  <span className="mt-0.5 block font-display text-sm font-bold leading-snug text-[#0E3F1E]">
                    De la récolte aux produits finis
                  </span>
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#0E3F1E]/70 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
