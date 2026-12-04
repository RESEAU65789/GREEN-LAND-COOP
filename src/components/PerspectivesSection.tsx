import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { DEVELOPMENT_AXES } from '../data/greenlandContent';

interface PerspectivesSectionProps {
  onPartnerContact: () => void;
}

export function PerspectivesSection({ onPartnerContact }: PerspectivesSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(DEVELOPMENT_AXES[0].id);

  const activeAxis =
    DEVELOPMENT_AXES.find((axis) => axis.id === selectedId) ?? DEVELOPMENT_AXES[0];

  return (
    <section id="perspectives" className="bg-[#F4F7EF] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#59A92C] uppercase">
            Nos perspectives de développement
          </p>
          <h2
            className="mt-3 font-display text-balance font-bold tracking-tight text-[#0E3F1E]"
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
          <div className="flex flex-col gap-3 lg:col-span-5">
            {DEVELOPMENT_AXES.map((axis) => {
              const isSelected = axis.id === activeAxis.id;
              return (
                <button
                  key={axis.id}
                  type="button"
                  onClick={() => setSelectedId(axis.id)}
                  aria-pressed={isSelected}
                  className={`flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59A92C] ${
                    isSelected
                      ? 'border-[#59A92C] bg-white text-[#0E3F1E] shadow-sm'
                      : 'border-[#0E3F1E]/10 bg-white/65 text-[#2C473A] hover:border-[#0E3F1E]/25 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold tabular-nums transition-colors ${
                        isSelected
                          ? 'bg-[#59A92C] text-white'
                          : 'bg-[#EDF3E8] text-[#0E3F1E]'
                      }`}
                    >
                      {axis.number}
                    </span>
                    <span className="font-display text-base font-bold text-[#0E3F1E] sm:text-lg">
                      {axis.title}
                    </span>
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                      isSelected ? 'translate-x-0.5 text-[#59A92C]' : 'text-[#4B6659]/50'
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
            className="flex flex-col justify-between rounded-3xl bg-[#0E3F1E] p-8 text-white shadow-sm sm:p-10 lg:col-span-7"
          >
            <div>
              <div className="flex items-center gap-2.5 text-xs text-[#EDF3E8]">
                <span className="font-bold text-[#CBE86B] tabular-nums">
                  Axe {activeAxis.number}
                </span>
                <span aria-hidden="true">·</span>
                <span>Feuille de route Green Hand COOP CA</span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {activeAxis.title}
              </h3>

              <p className="mt-4 text-base leading-relaxed text-[#EDF3E8]/90">
                {activeAxis.summary}
              </p>

              <div className="mt-8 rounded-2xl bg-[#165229] p-6">
                <p className="text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
                  Priorités de développement
                </p>
                <ul className="mt-4 space-y-3">
                  {activeAxis.focusPoints.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-sm leading-relaxed text-white/95 sm:text-base"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#59A92C] text-white"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
              <p className="text-sm text-[#EDF3E8]/90">
                Vous souhaitez échanger sur nos projets ou explorer une collaboration ?
              </p>
              <button
                type="button"
                onClick={onPartnerContact}
                className="group inline-flex min-h-11 items-center gap-3 rounded-xl bg-[#59A92C] py-1.5 pr-1.5 pl-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#498E22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Prendre contact</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#082312] text-white transition-transform duration-150 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
