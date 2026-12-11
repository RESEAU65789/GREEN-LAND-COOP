import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Expand, Play, X } from 'lucide-react';
import {
  BRAND_NAME,
  GALLERY_MEDIA,
  type GalleryCategoryId,
  type GalleryMediaItem,
} from '../data/greenlandContent';
import { BotanicalStemAccent } from './BotanicalStemAccent';
import { ResilientImage } from './ResilientImage';

const GALLERY_FILTERS: { id: GalleryCategoryId; label: string }[] = [
  { id: 'all', label: 'Toutes les activités' },
  { id: 'manioc-plantain', label: 'Manioc & Plantain' },
  { id: 'elevage-poulets', label: 'Élevage de poulets' },
  { id: 'palmeraie-cultures', label: 'Palmeraie & Cultures' },
];

export function GallerySection() {
  const [activeFilter, setActiveFilter] = useState<GalleryCategoryId>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const filteredItems: GalleryMediaItem[] =
    activeFilter === 'all'
      ? GALLERY_MEDIA
      : GALLERY_MEDIA.filter((item) => item.category === activeFilter);

  const selectedItem = selectedIndex !== null ? filteredItems[selectedIndex] ?? null : null;

  useEffect(() => {
    setSelectedIndex(null);
  }, [activeFilter]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length,
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length,
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, filteredItems.length]);

  const goLightbox = (delta: -1 | 1) => {
    setSelectedIndex((prev) => {
      if (prev === null) return null;
      return (prev + delta + filteredItems.length) % filteredItems.length;
    });
  };

  return (
    <section
      id="galerie"
      className="bg-gradient-to-b from-[#EEF4E8] via-[#E7F1E0] to-[#DFECD6] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Filter bar */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 border-b border-[#0E3F1E]/12 pb-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#3A7D23] uppercase">
              Galerie terrain & vidéos · {BRAND_NAME}
            </p>
            <h2
              className="mt-2.5 font-display text-balance font-bold tracking-tight text-[#0E3F1E]"
              style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.55rem)', lineHeight: 1.15 }}
            >
              Nos cultures de manioc, parcelles vivrières et élevage de poulets
            </h2>
            <BotanicalStemAccent variant="light" className="mt-3" />
            <p className="mt-2 text-sm leading-relaxed text-[#2C473A] sm:text-base">
              Découvrez en images et en vidéos nos plantations de manioc, de plantain, de maïs et
              de palmiers ainsi que notre bâtiment d’élevage avicole. Cliquez pour agrandir.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrer la galerie terrain"
            className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#0E3F1E]/15 bg-[#DFECD6] p-1.5"
          >
            {GALLERY_FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`min-h-10 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E3F1E] sm:text-sm ${
                    isActive
                      ? 'bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] text-white shadow-sm'
                      : 'text-[#1E472D] hover:bg-[#CEE2C2] hover:text-[#0E3F1E]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Spacious equal-sized photo & video gallery grid */}
        <motion.div layout className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => (
            <motion.button
              key={item.id}
              layout
              type="button"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={shouldReduceMotion ? undefined : { y: -4 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.45,
                delay: Math.min(idx * 0.05, 0.25),
                ease: [0.16, 1, 0.3, 1],
              }}
              onClick={() => setSelectedIndex(idx)}
              aria-label={`${item.mediaType === 'video' ? 'Lire la vidéo' : 'Agrandir'} : ${item.title}`}
              className="group relative overflow-hidden rounded-2xl border border-[#0E3F1E]/15 bg-[#082411] text-left shadow-sm transition-shadow duration-200 hover:border-[#59A92C]/60 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59A92C]"
            >
              <div className="aspect-[4/3] w-full">
                {item.mediaType === 'video' ? (
                  <video
                    src={item.src}
                    poster={item.poster}
                    muted
                    loop
                    autoPlay={!shouldReduceMotion}
                    playsInline
                    preload="metadata"
                    aria-label={item.alt}
                    className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${item.objectPosition}`}
                  />
                ) : (
                  <ResilientImage
                    src={item.src}
                    alt={item.alt}
                    fallbackTitle={item.title}
                    className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] ${item.objectPosition}`}
                  />
                )}
              </div>

              {/* Measured gradient scrim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061F0E]/92 via-[#061F0E]/25 via-45% to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-100"
              />

              {/* Top-right functional affordance icon (Play for videos, Expand for photos) */}
              <span
                aria-hidden="true"
                className={`absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-[#0E3F1E] shadow-sm backdrop-blur-xs transition-all duration-200 ${
                  item.mediaType === 'video'
                    ? 'opacity-95 group-hover:scale-105'
                    : 'opacity-0 group-hover:scale-105 group-hover:opacity-100'
                }`}
              >
                {item.mediaType === 'video' ? (
                  <Play className="h-4 w-4 fill-current" />
                ) : (
                  <Expand className="h-4 w-4" />
                )}
              </span>

              {/* Progressive hover caption reveal */}
              <div className="absolute inset-x-4 bottom-4">
                <p className="text-[11px] font-semibold tracking-wider text-[#CBE86B] uppercase">
                  {item.categoryLabel}
                </p>
                <h3 className="mt-0.5 font-display text-base font-bold text-white sm:text-lg">
                  {item.title}
                </h3>
                <p className="mt-1 max-h-12 text-xs leading-relaxed text-white/85 transition-all duration-300 sm:opacity-85 sm:group-hover:opacity-100 line-clamp-2">
                  {item.description}
                </p>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Immersive Dark-Backdrop Lightbox (supports both HD photos and field videos) */}
      <AnimatePresence>
        {selectedItem && selectedIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#041409]/92 p-4 backdrop-blur-md"
            onClick={() => setSelectedIndex(null)}
          >
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#082411] text-white shadow-2xl"
            >
              {/* Main media stage */}
              <div className="relative flex min-h-[300px] flex-1 items-center justify-center bg-[#05180B] p-2 sm:p-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedItem.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="flex max-h-[62vh] w-full items-center justify-center"
                  >
                    {selectedItem.mediaType === 'video' ? (
                      <video
                        key={selectedItem.src}
                        src={selectedItem.src}
                        poster={selectedItem.poster}
                        controls
                        autoPlay
                        playsInline
                        className="max-h-[62vh] w-auto max-w-full rounded-xl bg-black"
                      />
                    ) : (
                      <ResilientImage
                        src={selectedItem.src}
                        alt={selectedItem.alt}
                        fallbackTitle={selectedItem.title}
                        className="max-h-[62vh] w-auto rounded-xl object-contain"
                        priority
                      />
                    )}
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  aria-label="Fermer la galerie"
                  onClick={() => setSelectedIndex(null)}
                  className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-[#061F0E]/85 text-white transition-colors hover:bg-[#59A92C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <X className="h-5 w-5" />
                </button>

                {/* Prev / Next floating side controls */}
                <button
                  type="button"
                  aria-label="Média précédent"
                  onClick={() => goLightbox(-1)}
                  className="absolute top-1/2 left-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl border border-white/20 bg-[#061F0E]/80 text-white transition-colors hover:bg-[#59A92C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-4"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  aria-label="Média suivant"
                  onClick={() => goLightbox(1)}
                  className="absolute top-1/2 right-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl border border-white/20 bg-[#061F0E]/80 text-white transition-colors hover:bg-[#59A92C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-4"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Caption + thumbnail navigation strip */}
              <div className="border-t border-white/12 bg-[#082411] px-5 py-4 sm:px-8 sm:py-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
                      <span>{selectedItem.categoryLabel}</span>
                    </div>
                    <h3
                      id="gallery-lightbox-title"
                      className="mt-1 font-display text-lg font-bold text-white sm:text-xl"
                    >
                      {selectedItem.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#EDF3E8]/85 sm:text-sm">
                      {selectedItem.description}
                    </p>
                  </div>

                  <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#CBE86B]">
                    {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                    {String(filteredItems.length).padStart(2, '0')}
                  </span>
                </div>

                {/* Clickable thumbnail strip */}
                <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
                  {filteredItems.map((thumb, tIdx) => {
                    const isCurrent = tIdx === selectedIndex;
                    const thumbSrc = thumb.mediaType === 'video' ? thumb.poster ?? thumb.src : thumb.src;
                    return (
                      <button
                        key={thumb.id}
                        type="button"
                        onClick={() => setSelectedIndex(tIdx)}
                        aria-label={`Afficher ${thumb.title}`}
                        className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border transition-all ${
                          isCurrent
                            ? 'border-[#CBE86B] ring-2 ring-[#CBE86B]/50'
                            : 'border-white/15 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={thumbSrc}
                          alt=""
                          className={`h-full w-full object-cover ${thumb.objectPosition}`}
                        />
                        {thumb.mediaType === 'video' && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 flex items-center justify-center bg-black/35 text-white"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
