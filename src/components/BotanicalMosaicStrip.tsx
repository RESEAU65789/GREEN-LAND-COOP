import { motion } from 'motion/react';

interface MosaicTile {
  id: string;
  label: string;
  sublabel: string;
  targetSection: string;
  variant: 'dark' | 'meadow' | 'light';
  icon: 'sprout' | 'cassava' | 'mortar' | 'fish' | 'industry' | 'horizon';
}

const MOSAIC_TILES: MosaicTile[] = [
  {
    id: 'terre',
    label: 'Terroirs fertiles',
    sublabel: 'Origine agricole',
    targetSection: 'apropos',
    variant: 'dark',
    icon: 'sprout',
  },
  {
    id: 'manioc',
    label: 'Filière manioc',
    sublabel: 'Transformation',
    targetSection: 'activites',
    variant: 'meadow',
    icon: 'cassava',
  },
  {
    id: 'poulet',
    label: 'Épices poulets',
    sublabel: 'Assaisonnements',
    targetSection: 'produits',
    variant: 'light',
    icon: 'mortar',
  },
  {
    id: 'processus',
    label: 'Notre processus',
    sublabel: '5 étapes clés',
    targetSection: 'processus',
    variant: 'meadow',
    icon: 'industry',
  },
  {
    id: 'qualite',
    label: 'Maîtrise qualité',
    sublabel: 'Hygiène & rigueur',
    targetSection: 'engagement',
    variant: 'light',
    icon: 'fish',
  },
  {
    id: 'galerie',
    label: 'Galerie visuelle',
    sublabel: 'Terroirs & gammes',
    targetSection: 'galerie',
    variant: 'dark',
    icon: 'horizon',
  },
];

function TileGlyph({ icon, className }: { icon: MosaicTile['icon']; className?: string }) {
  switch (icon) {
    case 'sprout':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 40V22M24 22C24 14 31 10 38 11C38 18 33 23 24 22ZM24 26C24 19 18 15 11 16C11 23 16 27 24 26Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M14 40H34" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'cassava':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M11 33C15 24 24 17 36 14C37 22 30 33 17 36C14 36.8 10 35.5 11 33Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M20 26L28 21M18 31L24 28M34 15L38 11"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'mortar':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M11 22H37C37 30.5 31.2 37 24 37C16.8 37 11 30.5 11 22Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M18 37L16 40H32L30 37M28 22L35 11"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M8 24C13 17 21 15 29 19L39 14V34L29 29C21 33 13 31 8 24Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="15" cy="23" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'industry':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M9 38V20L19 25V20L29 25V13H39V38H9Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M16 38V31H22V38M29 31H33"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'horizon':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="13" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M11 24H37M24 11C28 15 28 33 24 37M24 11C20 15 20 33 24 37"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
  }
}

interface BotanicalMosaicStripProps {
  onNavigateSection: (sectionId: string) => void;
}

export function BotanicalMosaicStrip({ onNavigateSection }: BotanicalMosaicStripProps) {
  return (
    <section
      aria-label="Univers agro-industriel Green Hand COOP CA"
      className="relative z-20 bg-[#F4F7EF]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="-mt-8 grid grid-cols-2 overflow-hidden rounded-2xl border border-[#0E3F1E]/12 shadow-lg sm:grid-cols-3 lg:grid-cols-6">
          {MOSAIC_TILES.map((tile, idx) => {
            const styleClass =
              tile.variant === 'dark'
                ? 'bg-[#0E3F1E] text-white hover:bg-[#165229]'
                : tile.variant === 'meadow'
                  ? 'bg-[#59A92C] text-white hover:bg-[#498E22]'
                  : 'bg-white text-[#0E3F1E] hover:bg-[#EDF3E8]';

            const sublabelClass =
              tile.variant === 'light' ? 'text-[#4B6659]' : 'text-white/85';

            const iconClass =
              tile.variant === 'light'
                ? 'text-[#59A92C]'
                : tile.variant === 'meadow'
                  ? 'text-white'
                  : 'text-[#CBE86B]';

            return (
              <motion.button
                key={tile.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onNavigateSection(tile.targetSection)}
                className={`group flex flex-col items-start justify-between p-5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B8924A] ${styleClass}`}
              >
                <TileGlyph
                  icon={tile.icon}
                  className={`h-9 w-9 transition-transform duration-200 group-hover:scale-105 ${iconClass}`}
                />
                <div className="mt-5">
                  <p className="font-display text-sm font-semibold leading-snug">
                    {tile.label}
                  </p>
                  <p className={`mt-0.5 text-xs ${sublabelClass}`}>{tile.sublabel}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
