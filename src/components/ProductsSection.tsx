import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Compass, X } from 'lucide-react';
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
    <section id="produits" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header + functional filter tabs */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#59A92C] uppercase">
              Nos produits
            </p>
            <h2
              className="mt-3 font-display text-balance font-bold tracking-tight text-[#0E3F1E]"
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
            className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#0E3F1E]/10 bg-[#F4F7EF] p-1.5"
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

        {/* Agrigo "Future-Ready Farming Solutions" Grid: Title & link on top, rounded photo tucked at bottom */}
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
                className={`group flex flex-col justify-between overflow-hidden rounded-3xl transition-all duration-200 ${
                  product.isFuture
                    ? 'bg-[#0E3F1E] text-white shadow-sm'
                    : 'border border-[#0E3F1E]/10 bg-[#F4F7EF] text-[#0E3F1E] hover:border-[#59A92C]/45 hover:bg-[#EDF3E8]'
                } ${isFutureWide ? 'md:col-span-2 lg:col-span-2' : ''}`}
              >
                {product.isFuture ? (
                  /* Crop Matrix asymmetric dark-forest + meadow-green spotlight card */
                  <div className="flex h-full flex-col justify-between gap-8 p-7 sm:p-9 lg:flex-row lg:items-center">
                    <div className="max-w-xl">
                      <div className="flex items-center gap-2 text-xs font-medium text-[#CBE86B]">
                        <span>{product.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-white/80">Évolution continue</span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        {product.title}
                      </h3>
                      <p className="mt-3 text-base leading-relaxed text-[#EDF3E8]/85">
                        {product.description}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="group/btn inline-flex min-h-11 items-center gap-3 rounded-xl bg-[#59A92C] py-1.5 pr-1.5 pl-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#498E22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <span>Explorer la vision</span>
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#082312] text-white transition-transform duration-150 group-hover/btn:translate-x-0.5">
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectProductForInquiry(product.title)}
                          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:border-white/60 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <span>Nous contacter</span>
                        </button>
                      </div>
                    </div>

                    {/* Crop Matrix layered botanical emblem block */}
                    <div
                      aria-hidden="true"
                      className="flex shrink-0 items-center justify-center rounded-2xl bg-[#59A92C] p-2.5 lg:h-52 lg:w-52"
                    >
                      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F4F7EF] p-5 text-center text-[#0E3F1E]">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#0E3F1E] text-[#CBE86B]">
                          <Compass className="h-6 w-6" strokeWidth={1.6} />
                        </span>
                        <span className="mt-3 font-display text-sm font-bold text-[#0E3F1E]">
                          Nouvelles filières
                        </span>
                        <span className="mt-1 text-xs font-medium text-[#3D594B]">
                          Activités en expansion
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Agrigo-style product card: content & action at top, rounded photo tucked at bottom */
                  <div className="flex h-full flex-col justify-between p-6 sm:p-7">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#59A92C]">
                        <span>{product.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#4B6659]">Visuel illustratif</span>
                      </div>

                      <h3 className="mt-2.5 font-display text-xl font-bold text-[#0E3F1E]">
                        {product.title}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-[#498E22]">
                        {product.subtitle}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#2C473A]">
                        {product.description}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold tracking-wide text-[#0E3F1E] uppercase whitespace-nowrap shrink-0 transition-colors hover:text-[#59A92C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59A92C]"
                        >
                          <span>Détails de la gamme</span>
                          <ArrowUpRight className="h-4 w-4 text-[#59A92C]" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectProductForInquiry(product.title)}
                          className="inline-flex min-h-9 items-center rounded-lg border border-[#0E3F1E]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#0E3F1E] whitespace-nowrap shrink-0 transition-colors hover:border-[#59A92C] hover:bg-[#59A92C] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59A92C]"
                        >
                          S’informer
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 overflow-hidden rounded-2xl border border-[#0E3F1E]/10 bg-white p-1.5 shadow-xs">
                      <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#EDF3E8]">
                        <ResilientImage
                          src={product.image}
                          alt={product.imageAlt || product.title}
                          fallbackTitle={product.title}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                    </div>
                  </div>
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

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#082312]/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#0E3F1E]/15 bg-[#F4F7EF] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#59A92C]">
                  {selectedProduct.usageContext}
                </p>
                <h3
                  id="product-modal-title"
                  className="mt-1.5 font-display text-2xl font-bold text-[#0E3F1E]"
                >
                  {selectedProduct.title}
                </h3>
              </div>

              <button
                type="button"
                aria-label="Fermer la fiche produit"
                onClick={() => setSelectedProduct(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#0E3F1E]/15 bg-white text-[#0E3F1E] transition-colors hover:bg-[#EDF3E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59A92C]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedProduct.image && (
              <div className="mt-5 aspect-[16/10] overflow-hidden rounded-2xl border border-[#0E3F1E]/10 bg-white p-1.5">
                <ResilientImage
                  src={selectedProduct.image}
                  alt={selectedProduct.imageAlt || selectedProduct.title}
                  fallbackTitle={selectedProduct.title}
                  className="h-full w-full rounded-xl object-cover"
                />
              </div>
            )}

            <p className="mt-5 text-base leading-relaxed text-[#2C473A]">
              {selectedProduct.description}
            </p>

            <div className="mt-6 border-t border-[#0E3F1E]/12 pt-5">
              <p className="text-xs font-semibold tracking-wider text-[#59A92C] uppercase">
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
                      className="mt-2 h-1.5 w-3.5 shrink-0 rounded-full bg-[#59A92C]"
                    />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-[#0E3F1E]/12 pt-5">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="min-h-11 rounded-xl border border-[#0E3F1E]/20 bg-white px-4 py-2 text-sm font-medium text-[#0E3F1E] transition-colors hover:bg-[#EDF3E8]"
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
                className="min-h-11 rounded-xl bg-[#59A92C] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#498E22]"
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
