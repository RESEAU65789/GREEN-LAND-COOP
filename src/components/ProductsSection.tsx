import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Compass, X } from 'lucide-react';
import {
  PRODUCT_FILTERS,
  PRODUCT_RANGES,
  type ProductCategoryId,
  type ProductRange,
} from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

interface ProductsSectionProps {
  onSelectProductForInquiry: (productTitle: string) => void;
}

export function ProductsSection({ onSelectProductForInquiry }: ProductsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<ProductCategoryId>('all');
  const [selectedProduct, setSelectedProduct] = useState<ProductRange | null>(null);

  const visibleProducts =
    activeFilter === 'all'
      ? PRODUCT_RANGES
      : PRODUCT_RANGES.filter((item) => item.category === activeFilter);

  return (
    <section id="produits" className="bg-[#F6F7F3] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header + functional filter tabs */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#1E5E42] uppercase">
              Nos produits
            </p>
            <h2
              className="mt-3 font-display text-balance font-semibold tracking-tight text-[#0E2F23]"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', lineHeight: 1.15 }}
            >
              Des gammes pensées pour l’exigence culinaire et industrielle
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#2C473A]">
              Découvrez les principales familles de produits portées par Green Hand COOP CA, ainsi
              que nos espaces dédiés aux développements futurs.
            </p>
          </div>

          {/* Interactive segmented filter control */}
          <div
            role="tablist"
            aria-label="Filtrer les gammes de produits"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#0E2F23]/10 bg-[#EDF2EC] p-1.5"
          >
            {PRODUCT_FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5E42] sm:text-sm ${
                    isActive
                      ? 'bg-[#0E2F23] text-white shadow-sm'
                      : 'text-[#1E3B2E] hover:bg-white/70 hover:text-[#0E2F23]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Showcase Grid */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product, idx) => {
            const isFutureWide = product.isFuture && activeFilter === 'all';
            return (
              <motion.article
                key={product.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className={`group flex flex-col justify-between overflow-hidden rounded-xl border transition-colors duration-200 ${
                  product.isFuture
                    ? 'border-[#0E2F23]/20 bg-[#0E2F23] text-white'
                    : 'border-[#0E2F23]/10 bg-white text-[#0E2F23] hover:border-[#1E5E42]/35'
                } ${isFutureWide ? 'md:col-span-2 lg:col-span-2' : ''}`}
              >
                {product.isFuture ? (
                  /* Bespoke architectural card for "Et bien d'autres" */
                  <div className="flex h-full flex-col justify-between p-7 sm:p-9 lg:flex-row lg:items-center lg:gap-10">
                    <div className="max-w-xl">
                      <div className="flex items-center gap-2 text-xs text-[#C9A45C]">
                        <span>{product.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#86CFA0]">Évolution continue</span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-semibold tracking-wide text-white sm:text-3xl">
                        {product.title}
                      </h3>
                      <p className="mt-3 text-base leading-relaxed text-white/80">
                        {product.description}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#D6EBD9] px-4 py-2 text-sm font-semibold text-[#081C14] whitespace-nowrap shrink-0 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <span>Explorer la vision</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectProductForInquiry(product.title)}
                          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:border-white/60 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <span>Nous contacter</span>
                        </button>
                      </div>
                    </div>

                    {/* Custom inline botanical geometric emblem */}
                    <div
                      aria-hidden="true"
                      className="mt-8 flex shrink-0 items-center justify-center rounded-xl border border-white/12 bg-[#164433]/65 p-8 lg:mt-0 lg:h-52 lg:w-52"
                    >
                      <div className="flex flex-col items-center text-center">
                        <Compass className="h-10 w-10 text-[#C9A45C]" strokeWidth={1.35} />
                        <span className="mt-4 font-display text-sm font-medium text-[#D6EBD9]">
                          Nouvelles filières
                        </span>
                        <span className="mt-1 text-xs text-white/65">
                          Activités en expansion
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Standard high-craft product card */
                  <>
                    <div>
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDF2EC]">
                        <ResilientImage
                          src={product.image}
                          alt={product.imageAlt || product.title}
                          fallbackTitle={product.title}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </div>

                      <div className="p-6 sm:p-7">
                        {/* Unboxed metadata with typographic separator */}
                        <div className="flex items-center gap-2 text-xs font-medium text-[#3D594B]">
                          <span>{product.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>Visuel illustratif</span>
                        </div>

                        <h3 className="mt-2.5 font-display text-xl font-semibold text-[#0E2F23]">
                          {product.title}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-[#1E5E42]">
                          {product.subtitle}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-[#2C473A]">
                          {product.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-[#0E2F23]/8 px-6 py-4 sm:px-7">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#0E2F23] whitespace-nowrap shrink-0 transition-colors hover:text-[#1E5E42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5E42]"
                      >
                        <span>Détails de la gamme</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectProductForInquiry(product.title)}
                        className="inline-flex min-h-10 items-center rounded-lg border border-[#0E2F23]/15 px-3 py-1.5 text-xs font-medium text-[#0E2F23] whitespace-nowrap shrink-0 transition-colors hover:border-[#0E2F23] hover:bg-[#EDF2EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5E42]"
                      >
                        S’informer
                      </button>
                    </div>
                  </>
                )}
              </motion.article>
            );
          })}
        </div>

        {/* Honest editorial notice on illustrative visuals */}
        <p className="mt-8 text-xs leading-relaxed text-[#4B6659]">
          Note : Les visuels présentés dans cette rubrique sont des photographies illustratives
          destinées à présenter les futures gammes de Green Hand COOP CA en cours de déploiement.
        </p>
      </div>

      {/* Product Detail Modal (only opened on explicit user click) */}
      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061811]/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#0E2F23]/15 bg-[#F6F7F3] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#1E5E42]">
                  {selectedProduct.usageContext}
                </p>
                <h3
                  id="product-modal-title"
                  className="mt-1.5 font-display text-2xl font-semibold text-[#0E2F23]"
                >
                  {selectedProduct.title}
                </h3>
              </div>

              <button
                type="button"
                aria-label="Fermer la fiche produit"
                onClick={() => setSelectedProduct(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#0E2F23]/15 text-[#0E2F23] transition-colors hover:bg-[#EDF2EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5E42]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedProduct.image && (
              <div className="mt-5 aspect-[16/10] overflow-hidden rounded-lg border border-[#0E2F23]/10 bg-[#EDF2EC]">
                <ResilientImage
                  src={selectedProduct.image}
                  alt={selectedProduct.imageAlt || selectedProduct.title}
                  fallbackTitle={selectedProduct.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <p className="mt-5 text-base leading-relaxed text-[#2C473A]">
              {selectedProduct.description}
            </p>

            <div className="mt-6 border-t border-[#0E2F23]/12 pt-5">
              <p className="text-xs font-semibold tracking-wider text-[#1E5E42] uppercase">
                Orientation & caractéristiques prévues
              </p>
              <ul className="mt-3 space-y-2.5">
                {selectedProduct.details.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#11241C]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-3.5 shrink-0 bg-[#B8924A]"
                    />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-[#0E2F23]/12 pt-5">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="min-h-11 rounded-lg border border-[#0E2F23]/20 px-4 py-2 text-sm font-medium text-[#0E2F23] transition-colors hover:bg-[#EDF2EC]"
              >
                Fermer
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = selectedProduct.title;
                  setSelectedProduct(null);
                  onSelectProductForInquiry(title);
                }}
                className="min-h-11 rounded-lg bg-[#0E2F23] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E5E42]"
              >
                Demander des informations
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
