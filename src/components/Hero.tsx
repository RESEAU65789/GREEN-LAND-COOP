import { useEffect, useState, useCallback, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  BRAND_LOGO,
  BRAND_NAME,
  HERO_SLIDES,
  type HeroSectionTarget,
} from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  onNavigateSection: (section: HeroSectionTarget) => void;
  onContactClick: () => void;
}

const SLIDE_DURATION_MS = 6000;

export function Hero({ onNavigateSection, onContactClick }: HeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const totalSlides = HERO_SLIDES.length;
  const activeSlide = HERO_SLIDES[activeIndex];

  useEffect(() => {
    HERO_SLIDES.forEach((slide) => {
      const preloadImg = new Image();
      preloadImg.src = slide.image;
    });
  }, []);

  const goToSlide = useCallback(
    (index: number) => {
      const normalized = ((index % totalSlides) + totalSlides) % totalSlides;
      setActiveIndex(normalized);
    },
    [totalSlides],
  );

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, SLIDE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [shouldReduceMotion, totalSlides, activeIndex]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    }
  };

  const formatSlideNumber = (index: number) => String(index + 1).padStart(2, '0');

  return (
    <section
      id="accueil"
      aria-roledescription="carousel"
      aria-label={`Diaporama d’accueil ${BRAND_NAME}`}
      onKeyDown={handleKeyDown}
      className="relative overflow-hidden bg-[#082411] pt-[76px]"
    >
      {/* Keyframes for silky CSS progress fill pauseable mid-slide */}
      <style>{`
        @keyframes heroSlideProgress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>

      {/* =========================================================
          MOBILE & TABLET HERO (< lg)
         ========================================================= */}
      <div className="lg:hidden">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#061F0E]">
          <AnimatePresence mode="sync" initial={false}>
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              {activeSlide.orientation === 'landscape' ? (
                <motion.div
                  initial={{ scale: 1 }}
                  animate={{ scale: shouldReduceMotion ? 1 : 1.05 }}
                  transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                  className="h-full w-full"
                >
                  <ResilientImage
                    src={activeSlide.image}
                    alt={activeSlide.alt}
                    className={`h-full w-full object-cover ${activeSlide.objectPosition}`}
                    fallbackTitle={BRAND_NAME}
                    priority
                  />
                </motion.div>
              ) : (
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#061F0E] px-6 py-3">
                  <img
                    src={activeSlide.image}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-xl"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#061F0E]/55"
                  />
                  <div className="relative z-10 aspect-[3/4] h-full overflow-hidden rounded-xl border border-white/20 shadow-2xl">
                    <ResilientImage
                      src={activeSlide.image}
                      alt={activeSlide.alt}
                      className={`h-full w-full object-cover ${activeSlide.objectPosition}`}
                      fallbackTitle={BRAND_NAME}
                      priority
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Balanced emerald-to-sunlit contrast wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#061F0E]/68 via-[#0E3F1E]/20 to-transparent"
          />

          {/* Official Green Hand mist logo displayed cleanly on Slide 1 */}
          {activeSlide.showCenterLogo && (
            <div className="pointer-events-none absolute top-1/2 left-2 z-10 flex max-w-[50%] -translate-y-1/2 flex-col items-center text-center sm:left-5">
              <div className="rounded-full bg-[radial-gradient(ellipse_at_center,rgba(244,247,239,0.58)_0%,rgba(214,235,217,0.22)_52%,transparent_76%)] p-2.5 sm:p-4">
                <img
                  src={BRAND_LOGO}
                  alt={`Logo ${BRAND_NAME}`}
                  className="h-24 w-auto object-contain drop-shadow-[0_6px_16px_rgba(6,31,14,0.38)] sm:h-32"
                />
              </div>
              <p className="mt-1 font-display text-xs font-semibold italic tracking-[0.015em] text-white drop-shadow-[0_2px_10px_rgba(6,31,14,0.95)] sm:text-sm">
                « Cultiver l’excellence, bâtir l’avenir agricole. »
              </p>
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#082411] via-[#082411]/60 to-transparent"
          />
        </div>

        {/* Mobile text & controls block */}
        <div className="relative z-10 px-4 pt-4 pb-10 sm:px-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              aria-live="polite"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-wider text-[#CBE86B] uppercase">
                {activeSlide.kickerParts.map((part, idx) => (
                  <span key={part} className="inline-flex items-center gap-2">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-[#C9A45C]">
                        ·
                      </span>
                    )}
                    <span>{part}</span>
                  </span>
                ))}
              </div>

              <h1
                className="font-display text-balance font-bold tracking-tight text-white"
                style={{ fontSize: 'clamp(2.05rem, 6.8vw, 3rem)', lineHeight: 1.07 }}
              >
                <span>{activeSlide.title} </span>
                {activeSlide.accentWord && (
                  <span className="text-[#CBE86B]">{activeSlide.accentWord}</span>
                )}
              </h1>

              <div
                aria-hidden="true"
                className="mt-3 h-[2px] w-16 bg-gradient-to-r from-[#59A92C] via-[#CBE86B] to-transparent"
              />

              <p className="mt-3 font-display text-base font-medium italic leading-snug tracking-[0.01em] text-[#EDF3E8] sm:text-lg">
                {activeSlide.subtitle}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
                {activeSlide.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigateSection(activeSlide.ctaTarget)}
                  className="group inline-flex min-h-11 items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] py-2 pr-2 pl-5 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-md transition-all duration-200 hover:from-[#65BC34] hover:to-[#134F27]"
                >
                  <span>{activeSlide.ctaLabel}</span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#082312]/90 text-white">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onContactClick}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/35 bg-[#0E3F1E]/75 px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:border-white/80"
                >
                  <span>Nous contacter</span>
                  <ArrowDownRight className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Mobile slideshow controls */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#061F0E]/85 px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Diapositive précédente"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CBE86B]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Diapositive suivante"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CBE86B]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-1 items-center gap-1.5 px-1" role="tablist" aria-label="Sélectionner une diapositive">
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Diapositive ${idx + 1} : ${slide.title} ${slide.accentWord ?? ''}`}
                    onClick={() => goToSlide(idx)}
                    className="group relative flex h-8 flex-1 items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CBE86B]"
                  >
                    <span className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                      {isActive && (
                        <span
                          key={`${slide.id}-${activeIndex}`}
                          className="absolute inset-0 origin-left rounded-full bg-[#CBE86B]"
                          style={{
                            animation: shouldReduceMotion
                              ? 'none'
                              : `heroSlideProgress ${SLIDE_DURATION_MS}ms linear forwards`,
                          }}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-xs font-semibold tabular-nums text-white/90">
              {formatSlideNumber(activeIndex)}/{formatSlideNumber(totalSlides - 1)}
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================
          DESKTOP HERO (lg+): Full cinematic narrative slideshow
         ========================================================= */}
      <div className="relative hidden min-h-[86vh] flex-col justify-between pt-14 pb-8 lg:flex xl:min-h-[90vh]">
        {/* Full-bleed crossfade + Ken Burns slow zoom background */}
        <div className="absolute inset-0 overflow-hidden bg-[#061F0E]">
          <AnimatePresence mode="sync" initial={false}>
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              {activeSlide.orientation === 'landscape' && !activeSlide.framedCard ? (
                <motion.div
                  initial={{ scale: 1 }}
                  animate={{ scale: shouldReduceMotion ? 1 : 1.06 }}
                  transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                  className="h-full w-full"
                >
                  <ResilientImage
                    src={activeSlide.image}
                    alt={activeSlide.alt}
                    className={`h-full w-full object-cover ${activeSlide.objectPosition}`}
                    fallbackTitle={BRAND_NAME}
                    priority
                  />
                </motion.div>
              ) : (
                /* Atmospheric emerald backdrop for framed showcase slides so every detail stays tack-sharp */
                <div className="relative h-full w-full bg-[#061F0E]">
                  <img
                    src={activeSlide.image}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Layered contrast scrims ensuring readable copy across bright & shadowed photography */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#061F0E]/94 via-[#0B3418]/74 via-44% to-[#061F0E]/15"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#082411]/92 via-[#0E3F1E]/25 via-32% to-transparent"
          />

          {/* Subtle botanical concentric rings */}
          <svg
            aria-hidden="true"
            viewBox="0 0 640 640"
            className="pointer-events-none absolute -top-28 -left-24 h-[500px] w-[500px] text-[#CBE86B]/9"
            fill="none"
          >
            <circle cx="320" cy="320" r="230" stroke="currentColor" strokeWidth="1.25" />
            <circle
              cx="320"
              cy="320"
              r="290"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="6 10"
            />
          </svg>
        </div>

        {/* Main foreground stage */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-8 py-6">
          <div className="grid w-full items-center gap-6 lg:grid-cols-12">
            {/* Left column: Progressive narrative copy & action */}
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  aria-live="polite"
                >
                  <div className="mb-4 flex flex-wrap items-center gap-2.5 text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
                    <span aria-hidden="true" className="h-[1.5px] w-7 bg-[#59A92C]" />
                    {activeSlide.kickerParts.map((part, idx) => (
                      <span key={part} className="inline-flex items-center gap-2.5">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-[#C9A45C]">
                            ·
                          </span>
                        )}
                        <span>{part}</span>
                      </span>
                    ))}
                  </div>

                  <h1
                    className="font-display text-balance font-bold tracking-tight text-white drop-shadow-[0_4px_18px_rgba(6,31,14,0.45)]"
                    style={{ fontSize: 'clamp(2.4rem, 3.65vw, 3.75rem)', lineHeight: 1.05 }}
                  >
                    <span className="block">{activeSlide.title}</span>
                    {activeSlide.accentWord && (
                      <span className="mt-1 block text-[#CBE86B]">{activeSlide.accentWord}</span>
                    )}
                  </h1>

                  <div
                    aria-hidden="true"
                    className="mt-4 h-[2px] w-24 bg-gradient-to-r from-[#59A92C] via-[#CBE86B] to-transparent"
                  />

                  <p
                    className="mt-4 max-w-md font-display font-medium italic tracking-[0.01em] text-[#EDF3E8]"
                    style={{ fontSize: 'clamp(1.15rem, 1.48vw, 1.42rem)', lineHeight: 1.35 }}
                  >
                    {activeSlide.subtitle}
                  </p>

                  <p className="mt-4 max-w-md text-sm leading-relaxed text-white/90 xl:text-base">
                    {activeSlide.description}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => onNavigateSection(activeSlide.ctaTarget)}
                      className="group inline-flex min-h-12 items-center gap-3 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] py-2 pr-2 pl-5 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-lg transition-all duration-200 hover:from-[#65BC34] hover:via-[#438D26] hover:to-[#134F27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <span>{activeSlide.ctaLabel}</span>
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#082312]/90 text-white transition-transform duration-150 group-hover:translate-x-0.5">
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={onContactClick}
                      className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/40 bg-[#082411]/60 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 backdrop-blur-sm transition-colors duration-150 hover:border-white hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <span>Nous contacter</span>
                      <ArrowDownRight className="h-4 w-4 text-[#CBE86B]" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Center & Right area: Mist logo on flagship slide, framed portrait card on portrait slides, or open stage on landscape photos */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {activeSlide.showCenterLogo ? (
                  <motion.div
                    key="center-logo-lockup"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="grid items-center lg:grid-cols-7"
                  >
                    <div className="flex flex-col items-center justify-center text-center lg:col-span-3 lg:-translate-x-4">
                      <div className="relative flex items-center justify-center rounded-full bg-[radial-gradient(ellipse_at_center,rgba(244,247,239,0.56)_0%,rgba(203,232,107,0.16)_48%,transparent_75%)] px-6 pt-5 pb-3">
                        <img
                          src={BRAND_LOGO}
                          alt={`Emblème officiel ${BRAND_NAME}`}
                          className="h-48 w-auto max-w-none object-contain drop-shadow-[0_12px_28px_rgba(6,31,14,0.42)] xl:h-56"
                        />
                      </div>

                      <div className="mt-1 flex flex-col items-center">
                        <span
                          aria-hidden="true"
                          className="mb-2.5 h-[2px] w-16 bg-gradient-to-r from-transparent via-[#CBE86B] to-transparent"
                        />
                        <p className="max-w-[260px] font-display text-base font-semibold italic leading-snug tracking-[0.015em] text-white drop-shadow-[0_3px_14px_rgba(6,31,14,0.95)] xl:text-lg">
                          « Cultiver l’excellence, bâtir l’avenir agricole. »
                        </p>
                      </div>
                    </div>
                    <div aria-hidden="true" className="lg:col-span-4" />
                  </motion.div>
                ) : activeSlide.framedCard || activeSlide.orientation === 'portrait' ? (
                  <motion.div
                    key={`framed-card-${activeSlide.id}`}
                    initial={{ opacity: 0, x: 24, scale: 0.97 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -16, scale: 0.98 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="flex justify-end"
                  >
                    <div
                      className={`relative w-full overflow-hidden rounded-2xl border border-white/25 bg-[#061F0E] shadow-[0_24px_60px_rgba(4,20,9,0.65)] ${
                        activeSlide.orientation === 'landscape'
                          ? 'aspect-[16/10] max-w-[560px] xl:max-w-[620px]'
                          : 'aspect-[3/4] max-w-[360px] xl:max-w-[400px]'
                      }`}
                    >
                      <motion.div
                        initial={{ scale: 1 }}
                        animate={{ scale: shouldReduceMotion ? 1 : 1.04 }}
                        transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                        className="h-full w-full"
                      >
                        <ResilientImage
                          src={activeSlide.image}
                          alt={activeSlide.alt}
                          className={`h-full w-full object-cover ${activeSlide.objectPosition}`}
                          fallbackTitle={BRAND_NAME}
                          priority
                        />
                      </motion.div>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#061F0E]/75 via-transparent to-transparent"
                      />
                    </div>
                  </motion.div>
                ) : (
                  <div aria-hidden="true" className="min-h-[320px]" />
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Desktop interactive slideshow control bar */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-8">
          <div className="flex items-center justify-between gap-6 rounded-2xl border border-white/15 bg-[#061F0E]/82 px-4 py-3 backdrop-blur-md shadow-[0_14px_38px_rgba(4,18,8,0.45)]">
            {/* Navigation controls */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Diapositive précédente"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 text-white transition-colors hover:border-white/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CBE86B]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={goNext}
                aria-label="Diapositive suivante"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 text-white transition-colors hover:border-white/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CBE86B]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Interactive progress indicators */}
            <div
              className="flex flex-1 items-center gap-2"
              role="tablist"
              aria-label="Choisir une diapositive"
            >
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    title={`${formatSlideNumber(idx)} · ${slide.title} ${slide.accentWord ?? ''}`}
                    aria-label={`Afficher la diapositive ${idx + 1} : ${slide.title} ${slide.accentWord ?? ''}`}
                    onClick={() => goToSlide(idx)}
                    className="group relative flex h-8 flex-1 items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CBE86B]"
                  >
                    <span
                      className={`relative h-1.5 w-full overflow-hidden rounded-full transition-colors ${
                        isActive
                          ? 'bg-white/25'
                          : slide.isCharityFeatured
                            ? 'bg-[#CBE86B]/30 group-hover:bg-[#CBE86B]/60'
                            : 'bg-white/20 group-hover:bg-white/45'
                      }`}
                    >
                      {isActive && (
                        <span
                          key={`${slide.id}-${activeIndex}`}
                          className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-[#59A92C] to-[#CBE86B]"
                          style={{
                            animation: shouldReduceMotion
                              ? 'none'
                              : `heroSlideProgress ${SLIDE_DURATION_MS}ms linear forwards`,
                          }}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Slide counter & active focus label */}
            <div className="flex items-center gap-3 shrink-0 text-xs">
              <span className="max-w-[190px] truncate font-medium text-white/85">
                {activeSlide.isCharityFeatured ? 'Œuvre caritative · Écoles' : activeSlide.kickerParts[0]}
              </span>
              <span aria-hidden="true" className="text-[#C9A45C]">
                ·
              </span>
              <span className="font-mono font-semibold tabular-nums text-[#CBE86B]">
                {formatSlideNumber(activeIndex)} / {formatSlideNumber(totalSlides - 1)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
