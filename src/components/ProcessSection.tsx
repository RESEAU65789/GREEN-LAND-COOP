import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Factory,
  PackageCheck,
  ShieldCheck,
  Sprout,
  Store,
} from 'lucide-react';
import { PROCESS_STEPS } from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

const STEP_ICONS = [Sprout, PackageCheck, Factory, ShieldCheck, Store];

export function ProcessSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentStep = PROCESS_STEPS[activeIndex] ?? PROCESS_STEPS[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? PROCESS_STEPS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === PROCESS_STEPS.length - 1 ? 0 : prev + 1));
  };

  return (
    <section id="processus" className="border-y border-[#0E3F1E]/10 bg-[#EDF3E8] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#59A92C] uppercase">
              Notre processus de transformation
            </p>
            <h2
              className="mt-3 font-display text-balance font-bold tracking-tight text-[#0E3F1E]"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', lineHeight: 1.15 }}
            >
              Cinq étapes structurées, de la parcelle agricole aux produits finis
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#2C473A] sm:text-base">
            Chaque étape de notre chaîne de valeur est pensée pour préserver la richesse naturelle
            des récoltes et garantir des produits réguliers et soignés.
          </p>
        </div>

        {/* Horizontal 5-step connected progress bar (desktop) */}
        <div className="relative mt-12 hidden lg:block">
          <div
            aria-hidden="true"
            className="absolute top-6 right-10 left-10 h-0.5 bg-[#0E3F1E]/15"
          />
          <div className="relative grid grid-cols-5 gap-4">
            {PROCESS_STEPS.map((step, idx) => {
              const Icon = STEP_ICONS[idx % STEP_ICONS.length];
              const isActive = idx === activeIndex;
              const isCompleted = idx < activeIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-current={isActive ? 'step' : undefined}
                  className="group flex flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59A92C]"
                >
                  <span
                    className={`relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 transition-all duration-150 ${
                      isActive
                        ? 'border-[#59A92C] bg-[#59A92C] text-white shadow-md scale-105'
                        : isCompleted
                          ? 'border-[#0E3F1E] bg-[#0E3F1E] text-[#CBE86B]'
                          : 'border-[#0E3F1E]/15 bg-white text-[#0E3F1E] group-hover:border-[#59A92C]'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span
                    className={`mt-3 text-xs font-bold tabular-nums ${
                      isActive ? 'text-[#59A92C]' : 'text-[#4B6659]'
                    }`}
                  >
                    Étape {step.number}
                  </span>
                  <span className="mt-1 font-display text-sm font-bold leading-snug text-[#0E3F1E]">
                    {step.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Split Detail Stage */}
        <div className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:items-stretch">
          {/* Left selector list (full readability on mobile + desktop quick switching) */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            {PROCESS_STEPS.map((step, idx) => {
              const Icon = STEP_ICONS[idx % STEP_ICONS.length];
              const isActive = idx === activeIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={isActive}
                  className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59A92C] ${
                    isActive
                      ? 'border-[#59A92C] bg-white shadow-sm'
                      : 'border-[#0E3F1E]/10 bg-white/60 hover:border-[#0E3F1E]/25 hover:bg-white'
                  }`}
                >
                  <span
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isActive
                        ? 'bg-[#59A92C] text-white'
                        : 'bg-[#EDF3E8] text-[#0E3F1E]'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#59A92C]">
                      <span className="tabular-nums">{step.number}.</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#4B6659]">{step.subtitle}</span>
                    </div>
                    <p className="mt-0.5 font-display text-base font-bold text-[#0E3F1E] sm:text-lg">
                      {step.title}
                    </p>
                  </div>

                  <ArrowRight
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      isActive ? 'translate-x-0.5 text-[#59A92C]' : 'text-[#4B6659]/45'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right visual photographic spotlight */}
          <motion.div
            key={currentStep.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between rounded-3xl border border-[#0E3F1E]/10 bg-white p-5 shadow-sm sm:p-7 lg:col-span-7"
          >
            <div>
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#0E3F1E]">
                <ResilientImage
                  src={currentStep.image}
                  alt={currentStep.imageAlt}
                  fallbackTitle={currentStep.title}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#082312]/80 via-[#082312]/30 to-transparent"
                />
                <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between text-xs text-white">
                  <span className="font-semibold tracking-wide uppercase text-[#CBE86B]">
                    Étape {currentStep.number} / 05
                  </span>
                  <span className="text-white/85">{currentStep.subtitle}</span>
                </div>
              </div>

              <h3 className="mt-6 font-display text-2xl font-bold text-[#0E3F1E] sm:text-3xl">
                {currentStep.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#2C473A] sm:text-base">
                {currentStep.description}
              </p>

              <div className="mt-5 grid gap-3 rounded-2xl bg-[#F4F7EF] p-4 sm:grid-cols-2 sm:p-5">
                {currentStep.checkpoints.map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-2.5 text-xs font-semibold leading-snug text-[#11241C] sm:text-sm"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#59A92C] text-white"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </span>
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#0E3F1E]/10 pt-5">
              <span className="text-xs font-medium text-[#4B6659]">
                Parcourir les étapes du processus
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Étape précédente"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#0E3F1E]/15 bg-[#F4F7EF] text-[#0E3F1E] transition-colors hover:border-[#59A92C] hover:bg-[#59A92C] hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Étape suivante"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E3F1E] text-white transition-colors hover:bg-[#59A92C]"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
