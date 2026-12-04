import { useState } from 'react';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { BRAND_NAME, BRAND_SHORT_NAME, CONTACT_INFO } from '../data/greenlandContent';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'activites',
    question: `Quelles sont les principales activités de ${BRAND_NAME} ?`,
    answer: `${BRAND_SHORT_NAME} intervient dans la commercialisation, la valorisation et la transformation industrielle des produits agricoles. Nos axes actuels portent sur la transformation du manioc, la formulation et la commercialisation d’épices pour poulets, poissons et autres préparations alimentaires, tout en préparant de nouvelles filières industrielles.`,
  },
  {
    id: 'gammes',
    question: 'Quelles gammes de produits proposez-vous et allez-vous en développer d’autres ?',
    answer:
      'Nos gammes comprennent le manioc et ses produits dérivés, les épices pour poulets, les épices pour poissons ainsi que d’autres mélanges culinaires. Une catégorie dédiée (« Et bien d’autres produits à découvrir ») est prévue pour intégrer nos futures créations et transformations agricoles.',
  },
  {
    id: 'visuels',
    question: 'Les photographies présentées correspondent-elles déjà aux emballages définitifs ?',
    answer: `Les photographies affichées sur le site sont des visuels illustratifs soigneusement sélectionnés pour refléter nos matières premières agricoles et nos préparations culinaires, en attendant que ${BRAND_SHORT_NAME} publie les photographies de ses propres conditionnements définitifs.`,
  },
  {
    id: 'contact',
    question: `Comment contacter ${BRAND_SHORT_NAME} pour un renseignement ou un partenariat ?`,
    answer: `Vous pouvez nous écrire directement à ${CONTACT_INFO.email}, nous appeler au ${CONTACT_INFO.phoneLabel}, ou remplir le formulaire de demande d’informations situé juste ci-dessous.`,
  },
];

interface FaqSectionProps {
  onAskQuestion: () => void;
}

export function FaqSection({ onAskQuestion }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  return (
    <section className="border-t border-[#0E3F1E]/10 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left editorial intro */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider text-[#59A92C] uppercase">
              Questions fréquentes
            </p>
            <h2
              className="mt-3 font-display text-balance font-bold tracking-tight text-[#0E3F1E]"
              style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.5rem)', lineHeight: 1.15 }}
            >
              Vous avez des questions ? Nous vous répondons en toute transparence.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#2C473A]">
              Retrouvez les réponses essentielles concernant l’identité de {BRAND_SHORT_NAME}, nos
              gammes en développement et nos modalités d’échange.
            </p>

            <button
              type="button"
              onClick={onAskQuestion}
              className="group mt-7 inline-flex min-h-11 items-center gap-3 rounded-xl bg-[#59A92C] py-1.5 pr-1.5 pl-4 text-sm font-semibold text-white transition-colors hover:bg-[#498E22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E3F1E]"
            >
              <span>Poser une autre question</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0E3F1E] text-white transition-transform duration-150 group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </div>

          {/* Right accordion list with rounded Agrigo cards */}
          <div className="space-y-3 lg:col-span-7">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-5 transition-colors sm:p-6 ${
                    isOpen
                      ? 'border-[#59A92C]/40 bg-[#F4F7EF]'
                      : 'border-[#0E3F1E]/10 bg-white hover:border-[#0E3F1E]/25'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="flex w-full items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59A92C]"
                  >
                    <span className="font-display text-lg font-bold text-[#0E3F1E] sm:text-xl">
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-150 ${
                        isOpen
                          ? 'bg-[#59A92C] text-white'
                          : 'bg-[#EDF3E8] text-[#0E3F1E]'
                      }`}
                    >
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <p className="mt-3.5 pr-12 text-sm leading-relaxed text-[#2C473A] sm:text-base">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
