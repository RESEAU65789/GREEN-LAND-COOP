import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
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
    <section className="border-t border-[#0E2F23]/10 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left editorial intro */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider text-[#1E5E42] uppercase">
              Questions fréquentes
            </p>
            <h2
              className="mt-3 font-display text-balance font-semibold tracking-tight text-[#0E2F23]"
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
              className="mt-7 inline-flex min-h-11 items-center rounded-lg border border-[#0E2F23]/20 bg-[#F6F7F3] px-5 py-2.5 text-sm font-semibold text-[#0E2F23] transition-colors hover:border-[#0E2F23] hover:bg-[#EDF2EC]"
            >
              Poser une autre question
            </button>
          </div>

          {/* Right accordion list */}
          <div className="divide-y divide-[#0E2F23]/12 border-y border-[#0E2F23]/12 lg:col-span-7">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="py-5 sm:py-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="flex w-full items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E5E42]"
                  >
                    <span className="font-display text-lg font-semibold text-[#0E2F23] sm:text-xl">
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 ${
                        isOpen
                          ? 'border-[#0E2F23] bg-[#0E2F23] text-white'
                          : 'border-[#0E2F23]/20 bg-[#F6F7F3] text-[#0E2F23]'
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
