import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react';
import {
  GALLERY_FILTERS,
  GALLERY_ITEMS,
  type GalleryCategoryId,
  type GalleryItem,
} from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

interface GallerySectionProps {
  onExploreProducts: () => void;
}

export function GallerySection({ onExploreProducts }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategoryId>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const visibleItems =
    activeCategory === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const getBentoClass = (id: string, isFiltered: boolean) => {
    if (isFiltered) {
      return 'md:col-span-6 lg:col-span-4 h-[290px] sm:h-[310px]';
    }
    switch (id) {
      case 'gal-vallee':
        return 'md:col-span-12 lg:col-span-7 h-[300px] sm:h-[350px]';
      case 'gal-atelier':
        return 'md:col-span-6 lg:col-span-5 h-[300px] sm:h-[350px]';
      case 'gal-producteur':
        return 'md:col-span-6 lg:col-span-3 h-[300px] sm:h-[340px]';
      case 'gal-equipe-champ':
        return 'md:col-span-12 lg:col-span-6 h-[300px] sm:h-[340px]';
      case 'gal-productrice':
        return 'md:col-span-6 lg:col-span-3 h-[300px] sm:h-[340px]';
      case 'gal-manioc':
        return 'md:col-span-6 lg:col-span-5 h-[280px] sm:h-[310px]';
      case 'gal-poulet':
        return 'md:col-span-6 lg:col-span-3 h-[280px] sm:h-[310px]';
      case 'gal-poisson':
        return 'md:col-span-6 lg:col-span-4 h-[280px] sm:h-[310px]';
      case 'gal-autres':
        return 'md:col-span-12 lg:col-span-7 h-[270px] sm:h-[300px]';
      default:
        return 'md:col-span-6 lg:col-span-4 h-[290px]';
    }
  };

  const navigateLightbox = (direction: -1 | 1) => {
    if (!lightboxItem) return;
    const currentIndex = visibleItems.findIndex((item) => item.id === lightboxItem.id);
    if (currentIndex === -1) return;
    const nextIndex = (currentIndex + direction + visibleItems.length) % visibleItems.length;
    setLightboxItem(visibleItems[nextIndex]);
  };

  return (
    <section id="galerie" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Filter Controls */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#59A92C] uppercase">
              Galerie visuelle
            </p>
            <h2
              className="mt-3 font-display text-balance font-bold tracking-tight text-[#0E3F1E]"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', lineHeight: 1.15 }}
            >
              Plongée au cœur de nos terroirs, ateliers et préparations
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#2C473A]">
              Découvrez l’univers agricole et agro-industriel de Green Hand COOP CA à travers une
              sélection de vues illustrant nos cultures, nos équipes et nos matières premières.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrer la galerie photographique"
            className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#0E3F1E]/10 bg-[#F4F7EF] p-1.5"
          >
            {GALLERY_FILTERS.map((filter) => {
              const isActive = activeCategory === filter.id;
              return (
                <button
                  key={filter.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(filter.id)}
                  className={`min-h-10 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59A92C] sm:text-sm ${
                    isActive
                      ? 'bg-[#59A92C] text-white shadow-xs'
                      : 'text-[#1E3D2A] hover:bg-white hover:text-[#0E3F1E]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Multi-Proportion Bento Gallery Grid */}
        <div className="mt-12 grid gap-4 md:grid-cols-12 sm:gap-5">
          {visibleItems.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.25), ease: [0.16, 1, 0.3, 1] }}
              className={`group relative overflow-hidden rounded-3xl border border-[#0E3F1E]/10 bg-[#0E3F1E] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59A92C] ${getBentoClass(
                item.id,
                activeCategory !== 'all'
              )}`}
            >
              <ResilientImage
                src={item.image}
                alt={item.alt}
                fallbackTitle={item.title}
                className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
                  item.objectPosition === 'center top' ? 'object-top' : 'object-center'
                }`}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#082312]/90 via-[#082312]/20 to-transparent transition-opacity duration-200 group-hover:opacity-95"
              />

              <span
                aria-hidden="true"
                className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-[#0E3F1E] opacity-0 shadow-sm backdrop-blur-xs transition-all duration-200 group-hover:opacity-100"
              >
                <Expand className="h-4 w-4" />
              </span>

              <div className="absolute inset-x-5 bottom-4">
                <p className="text-[11px] font-semibold tracking-wider text-[#CBE86B] uppercase">
                  {item.categoryLabel}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold leading-snug text-white">
                  {item.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#EDF3E8]/85">
                  {item.caption}
                </p>
              </div>
            </motion.button>
          ))}

          {/* Editorial closer tile on full view to complete the 12-column row cleanly */}
          {activeCategory === 'all' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-between rounded-3xl bg-[#F4F7EF] p-7 text-[#0E3F1E] border border-[#0E3F1E]/10 md:col-span-12 lg:col-span-5 lg:h-[300px] sm:p-8"
            >
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#59A92C] uppercase">
                  Catalogue évolutif
                </p>
                <h3 className="mt-3 font-display text-2xl font-bold text-[#0E3F1E]">
                  Des visuels ancrés dans la réalité du terroir
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#2C473A]">
                  Ces photographies illustrent nos cultures, notre approche coopérative et nos
                  familles d’ingrédients, en accompagnement de nos futures gammes.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#0E3F1E]/10 pt-4">
                <span className="text-xs font-medium text-[#4B6659]">
                  Visuels illustratifs
                </span>
                <button
                  type="button"
                  onClick={onExploreProducts}
                  className="group inline-flex items-center gap-2 rounded-xl bg-[#59A92C] py-1.5 pr-1.5 pl-4 text-xs font-semibold text-white transition-colors hover:bg-[#498E22]"
                >
                  <span>Explorer le catalogue</span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#082312] text-white transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Lightbox Viewer */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#082312]/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#0E3F1E] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] w-full bg-[#082312]">
              <ResilientImage
                src={lightboxItem.image}
                alt={lightboxItem.alt}
                fallbackTitle={lightboxItem.title}
                className="h-full w-full object-contain"
              />
              <button
                type="button"
                aria-label="Fermer l'image agrandie"
                onClick={() => setLightboxItem(null)}
                className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#082312]/85 text-white transition-colors hover:bg-[#59A92C]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:px-8">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
                  {lightboxItem.categoryLabel}
                </p>
                <h3
                  id="gallery-lightbox-title"
                  className="mt-1 font-display text-xl font-bold text-white sm:text-2xl"
                >
                  {lightboxItem.title}
                </h3>
                <p className="mt-1 text-sm text-[#EDF3E8]/85">{lightboxItem.caption}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateLightbox(-1)}
                  aria-label="Image précédente"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-[#165229] text-white transition-colors hover:bg-[#59A92C]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateLightbox(1)}
                  aria-label="Image suivante"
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
