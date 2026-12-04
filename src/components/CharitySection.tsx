import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Expand, GraduationCap, HeartHandshake, Users, X } from 'lucide-react';
import { CHARITY_PHOTOS, type CharityPhoto } from '../data/greenlandContent';
import { BotanicalStemAccent } from './BotanicalStemAccent';
import { ResilientImage } from './ResilientImage';

interface CharitySectionProps {
  onContactSupport: () => void;
}

export function CharitySection({ onContactSupport }: CharitySectionProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<CharityPhoto | null>(null);

  const navigateLightbox = useCallback(
    (direction: -1 | 1) => {
      if (!selectedPhoto) return;
      const idx = CHARITY_PHOTOS.findIndex((p) => p.id === selectedPhoto.id);
      if (idx === -1) return;
      const nextIdx = (idx + direction + CHARITY_PHOTOS.length) % CHARITY_PHOTOS.length;
      setSelectedPhoto(CHARITY_PHOTOS[nextIdx]);
    },
    [selectedPhoto],
  );

  useEffect(() => {
    if (!selectedPhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPhoto(null);
      else if (e.key === 'ArrowRight') navigateLightbox(1);
      else if (e.key === 'ArrowLeft') navigateLightbox(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPhoto, navigateLightbox]);

  return (
    <section
      id="solidarite"
      className="border-y border-[#0E3F1E]/15 bg-gradient-to-b from-[#E5F0DD] via-[#DDEBD4] to-[#D4E5C9] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Concise general narrative on school charity outreach */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold tracking-wider text-[#3A7D23] uppercase">
              Œuvres caritatives & solidarité
            </p>
            <h2
              className="mt-2.5 font-display text-balance font-bold tracking-tight text-[#0E3F1E]"
              style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.55rem)', lineHeight: 1.14 }}
            >
              Green Hand COOP CA engagée auprès des écoles
            </h2>
            <BotanicalStemAccent variant="light" className="mt-3" />
            <p className="mt-4 text-sm leading-relaxed text-[#1E3F2B] sm:text-base">
              Notre coopérative mène des actions caritatives sur le terrain pour accompagner les
              établissements scolaires et soutenir les élèves.
            </p>

            <div className="mt-6 space-y-2.5">
              <div className="flex items-center gap-3 rounded-xl border border-[#0E3F1E]/15 bg-[#F3F8EE] px-4 py-3 transition-colors hover:border-[#59A92C]/50 hover:bg-[#EAF3E2]">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#59A92C] to-[#0E3F1E] text-white">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-[#0E3F1E]">
                  Remise de présents auprès des écoliers
                </span>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#0E3F1E]/15 bg-[#F3F8EE] px-4 py-3 transition-colors hover:border-[#59A92C]/50 hover:bg-[#EAF3E2]">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#59A92C] to-[#0E3F1E] text-white">
                  <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-[#0E3F1E]">
                  Présence directe sur le terrain
                </span>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#0E3F1E]/15 bg-[#F3F8EE] px-4 py-3 transition-colors hover:border-[#59A92C]/50 hover:bg-[#EAF3E2]">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#59A92C] to-[#0E3F1E] text-white">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-[#0E3F1E]">
                  Entraide et esprit coopératif
                </span>
              </div>
            </div>

            <div className="mt-7">
              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                onClick={onContactSupport}
                className="group inline-flex min-h-11 items-center gap-3 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] py-1.5 pr-1.5 pl-5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:from-[#65BC34] hover:via-[#438D26] hover:to-[#134F27] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E3F1E]"
              >
                <span>Échanger sur nos actions</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#082312]/90 text-white transition-transform duration-150 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </motion.button>
            </div>
          </motion.div>

          {/* Right column: Proportional 2-photo school charity showcase */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="grid gap-5 lg:col-span-7"
          >
            {CHARITY_PHOTOS.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelectedPhoto(photo)}
                className="group relative overflow-hidden rounded-3xl border border-[#0E3F1E]/10 bg-[#0E3F1E] text-left shadow-sm transition-shadow duration-200 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59A92C]"
              >
                <div className="aspect-[16/9] w-full">
                  <ResilientImage
                    src={photo.image}
                    alt={photo.alt}
                    fallbackTitle={photo.title}
                    className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                      photo.objectPosition ?? 'object-center'
                    }`}
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#082312]/90 via-[#082312]/35 to-transparent"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 text-[#0E3F1E] opacity-0 shadow-xs transition-opacity group-hover:opacity-100"
                >
                  <Expand className="h-4 w-4" />
                </span>
                <div className="absolute inset-x-5 bottom-4">
                  <p className="font-display text-base font-bold text-white sm:text-lg">
                    {photo.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#EDF3E8]/90 sm:text-sm">{photo.caption}</p>
                </div>
              </button>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Charity Lightbox Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="charity-lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#041409]/88 p-4 backdrop-blur-md"
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#0E3F1E] text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="relative flex max-h-[70vh] w-full items-center justify-center bg-[#082312]">
              <ResilientImage
                src={selectedPhoto.image}
                alt={selectedPhoto.alt}
                fallbackTitle={selectedPhoto.title}
                className="max-h-[70vh] w-auto object-contain"
              />
              <button
                type="button"
                aria-label="Fermer l’image"
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#082312]/85 text-white transition-colors hover:bg-[#59A92C]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:px-8">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
                  Action caritative · Green Hand COOP CA
                </p>
                <h3
                  id="charity-lightbox-title"
                  className="mt-1 font-display text-xl font-bold text-white"
                >
                  {selectedPhoto.title}
                </h3>
                <p className="mt-1 text-sm text-[#EDF3E8]/85">{selectedPhoto.caption}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateLightbox(-1)}
                  aria-label="Photo précédente"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-[#165229] text-white transition-colors hover:bg-[#59A92C]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateLightbox(1)}
                  aria-label="Photo suivante"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-[#165229] text-white transition-colors hover:bg-[#59A92C]"
                >
                  <ArrowRight className="h-4 w-4" />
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
