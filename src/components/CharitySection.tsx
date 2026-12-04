import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Expand, GraduationCap, HeartHandshake, Users, X } from 'lucide-react';
import { CHARITY_PHOTOS, type CharityPhoto } from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

interface CharitySectionProps {
  onContactSupport: () => void;
}

export function CharitySection({ onContactSupport }: CharitySectionProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<CharityPhoto | null>(null);

  const teamPortrait = CHARITY_PHOTOS[0];
  const classroomWide = CHARITY_PHOTOS[1];
  const courtyardWide = CHARITY_PHOTOS[2];

  const navigateLightbox = (direction: -1 | 1) => {
    if (!selectedPhoto) return;
    const idx = CHARITY_PHOTOS.findIndex((p) => p.id === selectedPhoto.id);
    if (idx === -1) return;
    const nextIdx = (idx + direction + CHARITY_PHOTOS.length) % CHARITY_PHOTOS.length;
    setSelectedPhoto(CHARITY_PHOTOS[nextIdx]);
  };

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

          {/* Right column: Proportional 3-photo school charity collage (portrait left + 2 landscapes stacked right) */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="grid gap-4 sm:grid-cols-12 lg:col-span-7"
          >
            {/* Left tall portrait frame for photo_1_HD */}
            <button
              type="button"
              onClick={() => setSelectedPhoto(teamPortrait)}
              className="group relative overflow-hidden rounded-3xl border border-[#0E3F1E]/10 bg-[#0E3F1E] text-left shadow-sm sm:col-span-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59A92C]"
            >
              <div className="aspect-[3/4] h-full w-full sm:aspect-auto sm:min-h-[430px]">
                <ResilientImage
                  src={teamPortrait.image}
                  alt={teamPortrait.alt}
                  fallbackTitle={teamPortrait.title}
                  className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                    teamPortrait.objectPosition ?? 'object-top'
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
              <div className="absolute inset-x-4 bottom-4">
                <p className="font-display text-sm font-bold text-white">{teamPortrait.title}</p>
                <p className="mt-0.5 text-xs text-[#EDF3E8]/85 line-clamp-2">
                  {teamPortrait.caption}
                </p>
              </div>
            </button>

            {/* Right column: Two stacked 16:10 landscape frames */}
            <div className="grid gap-4 sm:col-span-7">
              {[classroomWide, courtyardWide].map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  className="group relative overflow-hidden rounded-3xl border border-[#0E3F1E]/10 bg-[#0E3F1E] text-left shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59A92C]"
                >
                  <div className="aspect-[16/10] w-full">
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
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#082312]/90 via-[#082312]/30 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 text-[#0E3F1E] opacity-0 shadow-xs transition-opacity group-hover:opacity-100"
                  >
                    <Expand className="h-4 w-4" />
                  </span>
                  <div className="absolute inset-x-4 bottom-3.5">
                    <p className="font-display text-sm font-bold text-white sm:text-base">
                      {photo.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#EDF3E8]/85">{photo.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Charity Lightbox Modal */}
      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="charity-lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#082312]/85 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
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
          </div>
        </div>
      )}
    </section>
  );
}
