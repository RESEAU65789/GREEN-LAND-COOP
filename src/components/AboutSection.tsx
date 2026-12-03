import { motion } from 'motion/react';
import { ABOUT_IMAGE, BRAND_SHORT_NAME } from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';
import { FarmerDuoFrame } from './FarmerDuoFrame';

export function AboutSection() {
  return (
    <section id="apropos" className="bg-[#F6F7F3] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left editorial presentation column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-6"
          >
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#1E5E42] uppercase">
                À propos de {BRAND_SHORT_NAME}
              </p>
              <h2
                className="mt-3 font-display text-balance font-semibold tracking-tight text-[#0E2F23]"
                style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)', lineHeight: 1.15 }}
              >
                Une vision agro-industrielle ancrée dans nos terroirs et tournée vers la qualité
              </h2>
              <p className="mt-6 text-base leading-relaxed text-[#2C473A]">
                {BRAND_SHORT_NAME} est née d’une conviction claire : les richesses agricoles de
                nos terres méritent une transformation exigeante, moderne et rigoureuse afin de
                devenir des produits alimentaires fiables, accessibles et porteurs de valeur.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#2C473A]">
                Conçue dès l’origine comme une coopérative et entreprise multi-activités,{' '}
                {BRAND_SHORT_NAME} ne se limite pas à un seul produit. Notre démarche associe la
                transformation agricole, l’élaboration d’épices et de préparations alimentaires,
                ainsi que le développement progressif de nouvelles filières industrielles.
              </p>
            </div>

            {/* Clean hairline-separated principles */}
            <div className="mt-10 divide-y divide-[#0E2F23]/12 border-t border-[#0E2F23]/12">
              <div className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline">
                <span className="text-xs font-semibold text-[#B8924A] tabular-nums sm:col-span-2">
                  01.
                </span>
                <h3 className="font-display text-base font-semibold text-[#0E2F23] sm:col-span-4">
                  Ancrage agricole
                </h3>
                <p className="text-sm leading-relaxed text-[#3D594B] sm:col-span-6">
                  Valoriser les récoltes issues de nos terres en réduisant les pertes et en
                  élevant les standards de préparation.
                </p>
              </div>

              <div className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline">
                <span className="text-xs font-semibold text-[#B8924A] tabular-nums sm:col-span-2">
                  02.
                </span>
                <h3 className="font-display text-base font-semibold text-[#0E2F23] sm:col-span-4">
                  Rigueur industrielle
                </h3>
                <p className="text-sm leading-relaxed text-[#3D594B] sm:col-span-6">
                  Structurer des procédés propres, reproductibles et évolutifs pour répondre aux
                  exigences du marché alimentaire.
                </p>
              </div>

              <div className="grid gap-2 pt-5 sm:grid-cols-12 sm:items-baseline">
                <span className="text-xs font-semibold text-[#B8924A] tabular-nums sm:col-span-2">
                  03.
                </span>
                <h3 className="font-display text-base font-semibold text-[#0E2F23] sm:col-span-4">
                  Approche multi-gammes
                </h3>
                <p className="text-sm leading-relaxed text-[#3D594B] sm:col-span-6">
                  Déployer simultanément la filière manioc, les épices culinaires et de futures
                  gammes complémentaires.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right visual presentation column: Paired farmers in the plantation + Retained workshop photograph */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-5 lg:col-span-6"
          >
            {/* Frame 1: Cultivateur & Cultivatrice paired together against the plantation */}
            <div className="relative overflow-hidden rounded-xl border border-[#0E2F23]/12 bg-[#0E2F23] shadow-sm">
              <FarmerDuoFrame />
              <div className="flex items-center justify-between border-t border-white/10 bg-[#0E2F23] px-5 py-3 text-xs text-white/90">
                <span className="font-medium text-[#D6EBD9]">
                  Nos producteurs engagés au cœur des cultures
                </span>
                <span className="text-[#CBE86B]">Terre & savoir-faire</span>
              </div>
            </div>

            {/* Frame 2: Retained agro-industrial transformation workshop */}
            <div className="relative flex-1 overflow-hidden rounded-xl border border-[#0E2F23]/12 bg-[#EDF2EC]">
              <ResilientImage
                src={ABOUT_IMAGE}
                alt="Équipe de spécialistes africains en atelier de tri et de transformation agroalimentaire"
                className="h-64 w-full object-cover sm:h-72 lg:h-full"
                fallbackTitle="Savoir-faire agro-industriel"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#081C14]/80 to-transparent"
              />
              <div className="absolute inset-x-5 bottom-4 flex items-center justify-between text-xs text-white/95">
                <span>Transformation & assemblage maîtrisés</span>
                <span className="text-[#D6EBD9]">Image illustrative</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
