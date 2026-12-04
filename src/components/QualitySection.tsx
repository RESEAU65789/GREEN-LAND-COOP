import { motion } from 'motion/react';
import { Award, Cog, ShieldCheck, Sprout } from 'lucide-react';
import { PRODUCT_RANGES, QUALITY_COMMITMENTS } from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

const QUALITY_ICONS = [Sprout, Cog, ShieldCheck, Award];

export function QualitySection() {
  const showcaseVisuals = PRODUCT_RANGES.filter((item) => Boolean(item.image)).slice(0, 3);

  return (
    <section id="engagement" className="bg-[#0E3F1E] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left column: Agrigo deep-green showcase intro + Crop Matrix triple rounded photo strip */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
              Notre engagement qualité
            </p>
            <h2
              className="mt-3 font-display text-balance font-bold tracking-tight text-white"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', lineHeight: 1.15 }}
            >
              L’exigence alimentaire à chaque étape de la chaîne de valeur
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#EDF3E8]/85">
              Parce que la confiance se construit dès la conception des procédés, Green Hand COOP CA
              s’appuie sur des principes stricts de sélection, de transformation propre et de
              régularité gustative.
            </p>

            {/* Crop Matrix-inspired triple rounded showcase frames */}
            <div className="mt-8 grid grid-cols-3 gap-3">
              {showcaseVisuals.map((visual) => (
                <div
                  key={visual.id}
                  className="overflow-hidden rounded-2xl border-2 border-white/15 bg-[#165229] p-1 shadow-sm"
                >
                  <div className="aspect-[3/4] overflow-hidden rounded-xl">
                    <ResilientImage
                      src={visual.image}
                      alt={visual.imageAlt || visual.title}
                      fallbackTitle={visual.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-[#EDF3E8]/65">
              Images illustratives de nos matières premières agricoles et mélanges aromatiques.
            </p>
          </motion.div>

          {/* Right column: Agrigo 2x2 Quality Pillars with Meadow-Green Icon Badges */}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {QUALITY_COMMITMENTS.map((item, idx) => {
              const Icon = QUALITY_ICONS[idx % QUALITY_ICONS.length];
              return (
                <motion.div
                  key={item.number}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#165229] p-6 sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#59A92C] text-white shadow-xs">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-sm font-bold text-[#CBE86B] tabular-nums">
                        {item.number}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#EDF3E8]/85">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
