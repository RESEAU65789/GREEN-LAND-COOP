import { motion } from 'motion/react';
import { QUALITY_COMMITMENTS } from '../data/greenlandContent';

export function QualitySection() {
  return (
    <section id="engagement" className="border-y border-[#0E2F23]/10 bg-[#EDF2EC] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-[#1E5E42] uppercase">
              Notre engagement qualité
            </p>
            <h2
              className="mt-3 font-display text-balance font-semibold tracking-tight text-[#0E2F23]"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', lineHeight: 1.15 }}
            >
              L’exigence alimentaire à chaque étape de la chaîne de valeur
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#2C473A]">
              Parce que la confiance se construit dès la conception des procédés, Green Hand COOP CA
              s’appuie sur des principes stricts de sélection, de transformation propre et de
              régularité gustative.
            </p>
          </div>
        </div>

        {/* 4-pillar hairline architectural grid */}
        <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-[#0E2F23]/12 bg-[#0E2F23]/12 sm:grid-cols-2 lg:grid-cols-4">
          {QUALITY_COMMITMENTS.map((item, idx) => (
            <motion.div
              key={item.number}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-between bg-[#F6F7F3] p-7 sm:p-8"
            >
              <div>
                <span className="font-display text-sm font-semibold text-[#B8924A] tabular-nums">
                  {item.number}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-[#0E2F23]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#2C473A]">
                  {item.description}
                </p>
              </div>

              <div
                aria-hidden="true"
                className="mt-8 h-px w-10 bg-[#1E5E42]/35"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
