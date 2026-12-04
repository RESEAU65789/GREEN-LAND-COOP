import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { ACTIVITY_PILLARS } from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

interface ActivitiesSectionProps {
  onExploreProducts: () => void;
}

export function ActivitiesSection({ onExploreProducts }: ActivitiesSectionProps) {
  return (
    <section
      id="activites"
      className="relative bg-[#0E3F1E] pt-24 pb-20 text-white sm:pt-32 sm:pb-28"
    >
      {/* Smooth organic wave transition from #F4F7EF About section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 32"
          preserveAspectRatio="none"
          className="h-5 w-full text-[#F4F7EF] sm:h-7"
        >
          <path
            fill="currentColor"
            d="M0,0 L1440,0 L1440,14 C1310,28 1190,6 1050,18 C910,30 770,4 630,16 C490,28 360,8 220,20 C110,28 45,12 0,18 Z"
          />
        </svg>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
              Nos domaines d’activité
            </p>
            <h2
              className="mt-3 font-display text-balance font-bold tracking-tight text-white"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', lineHeight: 1.15 }}
            >
              Quatre pôles complémentaires au service de la transformation alimentaire
            </h2>
          </div>

          <button
            type="button"
            onClick={onExploreProducts}
            className="group inline-flex min-h-11 items-center gap-3 self-start rounded-xl bg-[#59A92C] py-1.5 pr-1.5 pl-5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#498E22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:self-auto"
          >
            <span>Voir les gammes associées</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#082312] text-white transition-transform duration-150 group-hover:translate-x-0.5">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </div>

        {/* Asymmetric 12-column Bento Grid (7+5 / 5+7) with dedicated photography & distinct visual identity per domain */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {ACTIVITY_PILLARS.map((pillar, index) => {
            /* Pillar 01: Production et valorisation agricole — Wide emerald split card with right field photo */
            if (pillar.theme === 'forest') {
              return (
                <motion.article
                  key={pillar.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="group grid overflow-hidden rounded-3xl border border-white/12 bg-[#165229] lg:col-span-7 lg:grid-cols-12"
                >
                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                    <div>
                      <div className="flex items-center gap-2.5 text-xs tracking-wide text-[#EDF3E8]/90">
                        <span className="font-bold text-[#CBE86B] tabular-nums">
                          {pillar.number}.
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{pillar.category}</span>
                      </div>

                      <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-white">
                        {pillar.title}
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-[#EDF3E8]/85">
                        {pillar.description}
                      </p>
                    </div>

                    <ul className="mt-6 space-y-2.5 border-t border-white/12 pt-5">
                      {pillar.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-white/90 sm:text-sm"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#59A92C] text-white"
                          >
                            <Check className="h-3 w-3" strokeWidth={2.5} />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 lg:col-span-6">
                    <div className="relative h-64 overflow-hidden rounded-2xl bg-[#082312] lg:h-full">
                      <ResilientImage
                        src={pillar.image}
                        alt={pillar.imageAlt}
                        fallbackTitle={pillar.title}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#082312]/75 to-transparent"
                      />
                      <span className="absolute bottom-3 left-3 text-[11px] font-medium text-[#EDF3E8]/90">
                        Terroirs & accompagnement agricole
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            }

            /* Pillar 02: Transformation industrielle du manioc — Cream Crop Matrix contrast card with top photo */
            if (pillar.theme === 'cream') {
              return (
                <motion.article
                  key={pillar.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl bg-[#F4F7EF] p-5 text-[#0E3F1E] shadow-sm sm:p-6 lg:col-span-5"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-white">
                    <ResilientImage
                      src={pillar.image}
                      alt={pillar.imageAlt}
                      fallbackTitle={pillar.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="mt-5 flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2.5 text-xs font-semibold text-[#59A92C]">
                        <span className="tabular-nums">{pillar.number}.</span>
                        <span aria-hidden="true">·</span>
                        <span>{pillar.category}</span>
                      </div>

                      <h3 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#0E3F1E]">
                        {pillar.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#2C473A]">
                        {pillar.description}
                      </p>
                    </div>

                    <ul className="mt-5 space-y-2 border-t border-[#0E3F1E]/10 pt-4">
                      {pillar.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-xs font-medium leading-relaxed text-[#11241C] sm:text-sm"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#0E3F1E] text-[#CBE86B]"
                          >
                            <Check className="h-3 w-3" strokeWidth={2.5} />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.article>
              );
            }

            /* Pillar 03: Développement de produits alimentaires — Deep Obsidian card with large workshop visual */
            if (pillar.theme === 'obsidian') {
              return (
                <motion.article
                  key={pillar.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-white/12 bg-[#082312] p-5 text-white sm:p-6 lg:col-span-5"
                >
                  <div>
                    <div className="flex items-center gap-2.5 text-xs tracking-wide text-[#CBE86B]">
                      <span className="font-bold tabular-nums">{pillar.number}.</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#EDF3E8]/80">{pillar.category}</span>
                    </div>

                    <h3 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-white">
                      {pillar.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#EDF3E8]/80">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="my-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0E3F1E]">
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <ResilientImage
                        src={pillar.image}
                        alt={pillar.imageAlt}
                        fallbackTitle={pillar.title}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>

                  <ul className="space-y-2 border-t border-white/12 pt-4">
                    {pillar.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-white/90 sm:text-sm"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#59A92C] text-white"
                        >
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.article>
              );
            }

            /* Pillar 04: Épices poulets & poissons — Vibrant Crop Matrix Meadow card with dual visuals + cream inset */
            return (
              <motion.article
                key={pillar.number}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl bg-[#59A92C] p-6 text-white shadow-sm sm:p-8 lg:col-span-7"
              >
                <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                  <div className="lg:col-span-7">
                    <div className="flex items-center gap-2.5 text-xs font-semibold text-white/95">
                      <span className="text-[#082312] tabular-nums">{pillar.number}.</span>
                      <span aria-hidden="true">·</span>
                      <span>{pillar.category}</span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-[1.7rem]">
                      {pillar.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-white/95 sm:text-base">
                      {pillar.description}
                    </p>
                  </div>

                  {/* Dual spices showcase (poulets + poissons) */}
                  <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                    <div className="overflow-hidden rounded-2xl border-2 border-white/25 bg-[#0E3F1E] shadow-xs">
                      <div className="aspect-[4/5] w-full overflow-hidden">
                        <ResilientImage
                          src={pillar.image}
                          alt={pillar.imageAlt}
                          fallbackTitle="Épices poulets"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                    </div>
                    {pillar.secondaryImage && (
                      <div className="overflow-hidden rounded-2xl border-2 border-white/25 bg-[#0E3F1E] shadow-xs">
                        <div className="aspect-[4/5] w-full overflow-hidden">
                          <ResilientImage
                            src={pillar.secondaryImage}
                            alt={pillar.secondaryImageAlt || 'Épices poissons'}
                            fallbackTitle="Épices poissons"
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Crop Matrix contrasting cream inset box */}
                <div className="mt-6 rounded-2xl bg-[#F4F7EF] p-5 text-[#0E3F1E] sm:p-6">
                  <div className="grid gap-3 sm:grid-cols-3">
                    {pillar.highlights.map((item) => (
                      <div key={item} className="flex items-start gap-2.5 text-xs font-semibold leading-snug text-[#11241C] sm:text-sm">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#0E3F1E] text-[#CBE86B]"
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
