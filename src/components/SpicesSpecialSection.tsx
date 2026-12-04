import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Expand, X } from 'lucide-react';
import { SPICE_JARS, type SpiceJar } from '../data/greenlandContent';
import { BotanicalStemAccent } from './BotanicalStemAccent';
import { ResilientImage } from './ResilientImage';

interface SpicesSpecialSectionProps {
  onSelectSpiceForInquiry: (topic: string) => void;
}

type JarFilterId = 'all' | SpiceJar['id'];

const JAR_FILTERS: { id: JarFilterId; label: string }[] = [
  { id: 'all', label: 'Les 3 bocaux' },
  { id: 'poulet-prestige', label: 'Poulet Prestige' },
  { id: 'poisson-royal', label: 'Poisson Royal' },
  { id: 'boeuf-soleil', label: 'Boeuf Soleil' },
];

export function SpicesSpecialSection({ onSelectSpiceForInquiry }: SpicesSpecialSectionProps) {
  const [activeJarFilter, setActiveJarFilter] = useState<JarFilterId>('all');
  const [zoomedJar, setZoomedJar] = useState<SpiceJar | null>(null);

  const visibleJars =
    activeJarFilter === 'all'
      ? SPICE_JARS
      : SPICE_JARS.filter((jar) => jar.id === activeJarFilter);

  useEffect(() => {
    if (!zoomedJar) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedJar(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedJar]);

  return (
    <section
      id="epices"
      className="relative bg-gradient-to-b from-[#0E3F1E] via-[#0B3318] to-[#082411] py-16 text-white sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial header + quick jar switcher */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 border-b border-white/15 pb-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
              Nos épices · Green Hand COOP CA
            </p>
            <h2
              className="mt-2.5 font-display text-balance font-bold tracking-tight text-white"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.65rem)', lineHeight: 1.15 }}
            >
              Poulet Prestige, Poisson Royal et Boeuf Soleil
            </h2>
            <BotanicalStemAccent variant="dark" className="mt-3" />
            <p className="mt-3 text-sm leading-relaxed text-[#EDF3E8]/85 sm:text-base">
              Nos trois bocaux transparents de 80 g, avec leurs compositions exactes pour vos
              cuissons.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrer les bocaux d’épices"
            className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#59A92C]/30 bg-[#071E0F] p-1.5"
          >
            {JAR_FILTERS.map((filter) => {
              const isActive = activeJarFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveJarFilter(filter.id)}
                  className={`min-h-10 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm ${
                    isActive
                      ? 'bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] text-white shadow-sm'
                      : 'text-[#CBE86B]/90 hover:bg-[#134A25] hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Official Spice Jars Grid (1:1 aspect ratio so lids, labels & seals stay 100% intact) */}
        <div
          className={`mt-12 grid gap-7 ${
            visibleJars.length === 1
              ? 'mx-auto max-w-xl grid-cols-1'
              : 'md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {visibleJars.map((jar, idx) => (
            <motion.article
              key={jar.id}
              layout
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={{ y: -5 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#59A92C]/25 bg-[#EBF3E4] p-3 text-[#0E3F1E] shadow-lg transition-shadow duration-200 hover:shadow-2xl"
            >
              <div>
                {/* Exact 1:1 visual frame preserving every detail of the official Green Hand jar */}
                <button
                  type="button"
                  onClick={() => setZoomedJar(jar)}
                  aria-label={`Agrandir le bocal ${jar.name}`}
                  className="relative block aspect-square w-full overflow-hidden rounded-2xl bg-[#0A4F13] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59A92C]"
                >
                  <ResilientImage
                    src={jar.image}
                    alt={jar.imageAlt}
                    fallbackTitle={jar.name}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-[#0E3F1E] opacity-0 shadow-sm backdrop-blur-xs transition-opacity duration-200 group-hover:opacity-100"
                  >
                    <Expand className="h-4 w-4" />
                  </span>
                </button>

                <div className="px-3 pt-5 pb-3 sm:px-4">
                  {/* Unboxed typographic metadata */}
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span className={jar.accentColorClass}>{jar.subtitle}</span>
                    <span aria-hidden="true" className="text-[#4B6659]">
                      ·
                    </span>
                    <span className="text-[#4B6659] tabular-nums">Poids net {jar.weight}</span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-bold text-[#0E3F1E]">
                    {jar.name}
                  </h3>

                  <div className="mt-4 space-y-3 border-t border-[#0E3F1E]/10 pt-4 text-sm">
                    <div>
                      <p className="text-[11px] font-bold tracking-wider text-[#59A92C] uppercase">
                        Composition
                      </p>
                      <p className="mt-1 leading-relaxed text-[#2C473A]">{jar.compositionFr}</p>
                    </div>

                    <div className="border-t border-[#0E3F1E]/8 pt-3">
                      <p className="text-[11px] font-bold tracking-wider text-[#59A92C] uppercase">
                        Idéal pour
                      </p>
                      <p className="mt-1 leading-relaxed text-[#11241C] font-medium">
                        {jar.idealFor}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#0E3F1E]/12 px-3 pt-4 pb-2 sm:px-4">
                <button
                  type="button"
                  onClick={() => onSelectSpiceForInquiry(jar.inquiryTopic)}
                  className="group/btn inline-flex min-h-11 flex-1 items-center justify-between rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] py-1.5 pr-1.5 pl-4 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:from-[#65BC34] hover:via-[#438D26] hover:to-[#134F27] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E3F1E]"
                >
                  <span>Commander / S’informer</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#082312]/90 text-white transition-transform duration-150 group-hover/btn:translate-x-0.5">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Full-size Spice Jar Lightbox */}
      <AnimatePresence>
        {zoomedJar && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="spice-zoom-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#041409]/88 p-4 backdrop-blur-md"
            onClick={() => setZoomedJar(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative grid max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 bg-[#F4F7EF] text-[#0E3F1E] shadow-2xl md:grid-cols-12"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="relative aspect-square bg-[#0A4F13] md:col-span-6">
              <ResilientImage
                src={zoomedJar.image}
                alt={zoomedJar.imageAlt}
                fallbackTitle={zoomedJar.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className={`text-xs font-bold ${zoomedJar.accentColorClass}`}>
                      {zoomedJar.subtitle} · {zoomedJar.weight}
                    </p>
                    <h3
                      id="spice-zoom-title"
                      className="mt-1 font-display text-2xl font-bold text-[#0E3F1E]"
                    >
                      {zoomedJar.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    aria-label="Fermer l’aperçu du bocal"
                    onClick={() => setZoomedJar(null)}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0E3F1E]/15 bg-white text-[#0E3F1E] transition-colors hover:bg-[#EDF3E8]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-6 space-y-4 border-t border-[#0E3F1E]/12 pt-5 text-sm">
                  <div>
                    <p className="text-xs font-bold tracking-wider text-[#59A92C] uppercase">
                      Composition
                    </p>
                    <p className="mt-1 leading-relaxed text-[#2C473A]">{zoomedJar.compositionFr}</p>
                  </div>

                  <div>
                    <p className="text-xs font-bold tracking-wider text-[#59A92C] uppercase">
                      Ingredients
                    </p>
                    <p className="mt-1 leading-relaxed text-[#4B6659] italic">
                      {zoomedJar.ingredientsEn}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold tracking-wider text-[#59A92C] uppercase">
                      Idéal pour
                    </p>
                    <p className="mt-1 leading-relaxed font-medium text-[#11241C]">
                      {zoomedJar.idealFor}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#0E3F1E]/12 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    const topic = zoomedJar.inquiryTopic;
                    setZoomedJar(null);
                    onSelectSpiceForInquiry(topic);
                  }}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#65BC34] hover:to-[#134F27]"
                >
                  <span>Commander / S’informer</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
