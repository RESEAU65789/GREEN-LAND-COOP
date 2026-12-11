import { motion } from 'motion/react';
import { ArrowRight, Feather, PackageCheck, Sprout, Wheat } from 'lucide-react';
import { ABOUT_PILLARS, BRAND_SHORT_NAME } from '../data/greenlandContent';
import { BotanicalStemAccent } from './BotanicalStemAccent';

const PILLAR_ICONS = [Sprout, Wheat, Feather, PackageCheck];

interface AboutSectionProps {
  onExploreGallery: () => void;
}

export function AboutSection({ onExploreGallery }: AboutSectionProps) {
  return (
    <section
      id="apropos"
      className="bg-gradient-to-b from-[#EEF4E8] via-[#E5EFE0] to-[#DCEAD4] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Clear, substantive presentation centering manioc, agriculture & poultry farming */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold tracking-wider text-[#3A7D23] uppercase">
              Présentation · {BRAND_SHORT_NAME}
            </p>
            <h2
              className="mt-3 font-display text-balance font-bold tracking-tight text-[#0E3F1E]"
              style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.55rem)', lineHeight: 1.15 }}
            >
              Production agricole et élevage de poulets, avec le manioc au cœur de notre activité
            </h2>
            <BotanicalStemAccent variant="light" className="mt-3" />
            <p className="mt-4 text-sm leading-relaxed text-[#1E3F2B] sm:text-base">
              <strong className="font-semibold text-[#0E3F1E]">{BRAND_SHORT_NAME}</strong> est une
              entreprise et coopérative dédiée à la production agricole et à l’élevage. La culture et
              la production du manioc occupent une place centrale dans notre exploitation et
              constituent notre activité principale.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#1E3F2B] sm:text-base">
              En complément du manioc, nous cultivons le plantain, le maïs ainsi que d’autres
              productions agricoles de terroir — dont nos parcelles de palmiers et nos préparations
              d’épices en bocal — tout en développant l’élevage et la production de poulets.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#425E4E]">
              À titre secondaire, la coopérative peut également poser ponctuellement des gestes
              caritatifs et contribuer à des actions sociales.
            </p>

            <div className="mt-7">
              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                onClick={onExploreGallery}
                className="group inline-flex min-h-11 items-center gap-3 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] py-1.5 pr-1.5 pl-5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:from-[#65BC34] hover:via-[#438D26] hover:to-[#134F27] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E3F1E]"
              >
                <span>Voir nos cultures et élevages</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#082312]/90 text-white transition-transform duration-150 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </motion.button>
            </div>
          </motion.div>

          {/* Right column: Crisp 2x2 architectural pillar cards showcasing cassava flagship, crops, poultry & processing */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {ABOUT_PILLARS.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <motion.div
                  key={pillar.number}
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  whileHover={{ y: -5 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  tabIndex={0}
                  className="group relative overflow-hidden rounded-2xl border border-[#0E3F1E]/15 bg-[#F4F8EF] p-6 shadow-xs transition-all duration-200 hover:border-[#59A92C]/65 hover:bg-[#EAF3E2] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59A92C]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#59A92C] to-[#0E3F1E] text-white shadow-xs transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-xs font-bold text-[#3A7D23] tabular-nums transition-colors group-hover:text-[#0E3F1E]">
                      {pillar.number}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#0E3F1E]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#2C473A] transition-all duration-300 sm:opacity-80 sm:translate-y-0.5 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100">
                    {pillar.description}
                  </p>
                  <div
                    aria-hidden="true"
                    className="mt-4 h-[2px] w-14 origin-left scale-x-25 bg-gradient-to-r from-[#59A92C] to-[#0E3F1E] transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
