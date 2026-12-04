import { motion } from 'motion/react';
import { Factory, Layers, Sprout } from 'lucide-react';
import { ABOUT_IMAGE, BRAND_SHORT_NAME } from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';
import { FarmerDuoFrame } from './FarmerDuoFrame';

export function AboutSection() {
  return (
    <section id="apropos" className="bg-[#F4F7EF] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 3-Column Asymmetric Editorial Layout inspired by Agrigo & Crop Matrix */}
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Column 1 (Left): Tall rounded portrait frame of the paired farmers */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-3"
          >
            <div className="relative flex-1 overflow-hidden rounded-3xl border border-[#0E3F1E]/12 bg-[#0E3F1E] shadow-sm">
              <FarmerDuoFrame className="h-full" />
              <div className="border-t border-white/10 bg-[#0E3F1E] px-5 py-4">
                <p className="font-display text-sm font-semibold text-white">
                  Terre & producteurs
                </p>
                <p className="mt-0.5 text-xs text-[#CBE86B]">
                  Engagement agricole de terrain
                </p>
              </div>
            </div>
          </motion.div>

          {/* Column 2 (Center): Editorial presentation + crisp white feature cards */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-5"
          >
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#59A92C] uppercase">
                À propos de {BRAND_SHORT_NAME}
              </p>
              <h2
                className="mt-3 font-display text-balance font-bold tracking-tight text-[#0E3F1E]"
                style={{ fontSize: 'clamp(1.85rem, 2.8vw, 2.55rem)', lineHeight: 1.15 }}
              >
                Une vision agro-industrielle ancrée dans nos terroirs et tournée vers la qualité
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-[#2C473A] sm:text-base">
                {BRAND_SHORT_NAME} est née d’une conviction claire : les richesses agricoles de
                nos terres méritent une transformation exigeante, moderne et rigoureuse afin de
                devenir des produits alimentaires fiables, accessibles et porteurs de valeur.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#2C473A] sm:text-base">
                Conçue dès l’origine comme une coopérative et entreprise multi-activités,{' '}
                {BRAND_SHORT_NAME} associe la transformation agricole, l’élaboration d’épices et de
                préparations alimentaires, ainsi que le développement progressif de nouvelles
                filières industrielles.
              </p>
            </div>

            {/* Clean Agrigo-style crisp white architectural sub-cards */}
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#0E3F1E]/10 bg-white p-5 shadow-xs">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF3E8] text-[#59A92C]">
                  <Sprout className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3.5 font-display text-base font-semibold text-[#0E3F1E]">
                  01. Ancrage agricole
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#3D594B]">
                  Valoriser les récoltes issues de nos terres en réduisant les pertes et en élevant
                  les standards.
                </p>
              </div>

              <div className="rounded-2xl border border-[#0E3F1E]/10 bg-white p-5 shadow-xs">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF3E8] text-[#59A92C]">
                  <Factory className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3.5 font-display text-base font-semibold text-[#0E3F1E]">
                  02. Rigueur industrielle
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#3D594B]">
                  Structurer des procédés propres, reproductibles et évolutifs pour le marché
                  alimentaire.
                </p>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-[#0E3F1E]/10 bg-white p-5 shadow-xs sm:col-span-2">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0E3F1E] text-[#CBE86B]">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0E3F1E]">
                    03. Approche multi-gammes
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#3D594B]">
                    Déployer simultanément la filière manioc, les épices culinaires et de futures
                    gammes complémentaires.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#0E3F1E]/10 pt-5">
              <span className="text-xs font-medium text-[#3D594B]">
                De la parcelle à la commercialisation
              </span>
              <a
                href="#processus"
                className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#0E3F1E] uppercase transition-colors hover:text-[#59A92C]"
              >
                <span>Voir notre processus</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </motion.div>

          {/* Column 3 (Right): Tall rounded documentary transformation workshop frame */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-4"
          >
            <div className="relative h-full min-h-[340px] overflow-hidden rounded-3xl border border-[#0E3F1E]/10 bg-white p-2 shadow-sm">
              <div className="relative h-full overflow-hidden rounded-[1.25rem]">
                <ResilientImage
                  src={ABOUT_IMAGE}
                  alt="Équipe de spécialistes africains en atelier de tri et de transformation agroalimentaire"
                  className="h-full w-full object-cover"
                  fallbackTitle="Savoir-faire agro-industriel"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#082312]/85 via-[#0E3F1E]/35 to-transparent"
                />
                <div className="absolute inset-x-5 bottom-4 flex items-center justify-between text-xs text-white/95">
                  <span className="font-medium">Transformation & assemblage maîtrisés</span>
                  <span className="text-[#CBE86B]">Image illustrative</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
