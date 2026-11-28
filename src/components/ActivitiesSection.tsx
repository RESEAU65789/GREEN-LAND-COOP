import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ACTIVITY_PILLARS } from '../data/greenlandContent';

interface ActivitiesSectionProps {
  onExploreProducts: () => void;
}

export function ActivitiesSection({ onExploreProducts }: ActivitiesSectionProps) {
  return (
    <section id="activites" className="bg-[#0E2F23] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#C9A45C] uppercase">
              Nos activités
            </p>
            <h2
              className="mt-3 font-display text-balance font-semibold tracking-tight text-white"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', lineHeight: 1.15 }}
            >
              Des pôles complémentaires au service de la transformation alimentaire
            </h2>
          </div>

          <button
            type="button"
            onClick={onExploreProducts}
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg border border-white/25 px-4 py-2 text-sm font-medium text-[#D6EBD9] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#D6EBD9] hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6EBD9] md:self-auto"
          >
            <span>Voir les gammes associées</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Asymmetric Bento Grid: 1 featured wide pillar + 2 complementary pillars */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {ACTIVITY_PILLARS.map((pillar, index) => {
            const isFeatured = Boolean(pillar.featured);
            return (
              <motion.article
                key={pillar.number}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={`flex flex-col justify-between rounded-xl border border-white/12 p-7 sm:p-8 ${
                  isFeatured
                    ? 'bg-[#164433] lg:col-span-12 lg:grid lg:grid-cols-12 lg:gap-10'
                    : 'bg-[#0A241A] lg:col-span-6'
                }`}
              >
                <div className={isFeatured ? 'lg:col-span-7' : ''}>
                  <div className="flex items-center gap-3 text-xs tracking-wide text-[#86CFA0]">
                    <span className="font-semibold text-[#C9A45C] tabular-nums">
                      {pillar.number}.
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pillar.category}</span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-semibold tracking-wide text-white sm:text-[1.65rem]">
                    {pillar.title}
                  </h3>

                  <p className="mt-4 text-base leading-relaxed text-white/80">
                    {pillar.description}
                  </p>
                </div>

                <div
                  className={`${
                    isFeatured
                      ? 'mt-8 border-t border-white/12 pt-6 lg:col-span-5 lg:mt-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8'
                      : 'mt-8 border-t border-white/12 pt-6'
                  }`}
                >
                  <p className="text-xs font-medium tracking-wider text-[#D6EBD9]/75 uppercase">
                    Axes d’intervention
                  </p>
                  <ul className="mt-4 space-y-3">
                    {pillar.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-relaxed text-white/90"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-4 shrink-0 bg-[#C9A45C]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
