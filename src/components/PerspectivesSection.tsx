import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { DEVELOPMENT_AXES } from '../data/greenlandContent';

interface PerspectivesSectionProps {
  onPartnerContact: () => void;
}

export function PerspectivesSection({ onPartnerContact }: PerspectivesSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(DEVELOPMENT_AXES[0].id);

  const activeAxis =
    DEVELOPMENT_AXES.find((axis) => axis.id === selectedId) ?? DEVELOPMENT_AXES[0];

  return (
    <section id="perspectives" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#1E5E42] uppercase">
            Nos perspectives de développement
          </p>
          <h2
            className="mt-3 font-display text-balance font-semibold tracking-tight text-[#0E2F23]"
            style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', lineHeight: 1.15 }}
          >
            Construire un acteur agro-industriel durable et évolutif
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#2C473A]">
            Green Hand COOP CA déploie son projet par étapes maîtrisées, afin de consolider chaque
            activité tout en préparant l’ouverture de nouvelles gammes alimentaires.
          </p>
        </div>

        {/* Interactive 2-column trajectory explorer */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left selector list */}
          <div className="flex flex-col divide-y divide-[#0E2F23]/10 border-y border-[#0E2F23]/10 lg:col-span-5">
            {DEVELOPMENT_AXES.map((axis) => {
              const isSelected = axis.id === activeAxis.id;
              return (
                <button
                  key={axis.id}
                  type="button"
                  onClick={() => setSelectedId(axis.id)}
                  aria-pressed={isSelected}
                  className={`flex w-full items-center justify-between gap-4 px-4 py-5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1E5E42] ${
                    isSelected
                      ? 'bg-[#EDF2EC] text-[#0E2F23]'
                      : 'bg-white text-[#2C473A] hover:bg-[#F6F7F3]'
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isSelected ? 'text-[#B8924A]' : 'text-[#4B6659]'
                      }`}
                    >
                      {axis.number}.
                    </span>
                    <span className="font-display text-lg font-semibold text-[#0E2F23]">
                      {axis.title}
                    </span>
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                      isSelected ? 'translate-x-0.5 text-[#1E5E42]' : 'text-[#4B6659]/50'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right detail panel */}
          <motion.div
            key={activeAxis.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between rounded-xl border border-[#0E2F23]/12 bg-[#0E2F23] p-8 text-white sm:p-10 lg:col-span-7"
          >
            <div>
              <div className="flex items-center gap-2.5 text-xs text-[#D6EBD9]">
                <span className="font-semibold text-[#C9A45C] tabular-nums">
                  Axe {activeAxis.number}
                </span>
                <span aria-hidden="true">·</span>
                <span>Feuille de route Green Hand COOP CA</span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-semibold tracking-wide text-white sm:text-3xl">
                {activeAxis.title}
              </h3>

              <p className="mt-4 text-base leading-relaxed text-white/85">
                {activeAxis.summary}
              </p>

              <div className="mt-8 border-t border-white/15 pt-6">
                <p className="text-xs font-medium tracking-wider text-[#86CFA0] uppercase">
                  Priorités de développement
                </p>
                <ul className="mt-4 space-y-3">
                  {activeAxis.focusPoints.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-sm leading-relaxed text-white/90 sm:text-base"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1 w-4 shrink-0 bg-[#C9A45C]"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
              <p className="text-sm text-[#D6EBD9]">
                Vous souhaitez échanger sur nos projets ou explorer une collaboration ?
              </p>
              <button
                type="button"
                onClick={onPartnerContact}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#D6EBD9] px-5 py-2.5 text-sm font-semibold text-[#081C14] whitespace-nowrap shrink-0 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Prendre contact</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
