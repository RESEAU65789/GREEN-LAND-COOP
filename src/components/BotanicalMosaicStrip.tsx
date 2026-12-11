import { motion } from 'motion/react';

interface MosaicTile {
  id: string;
  label: string;
  sublabel: string;
  targetSection: string;
  variant: 'dark' | 'meadow' | 'light';
  icon: 'sprout' | 'field' | 'mortar' | 'mail';
}

const MOSAIC_TILES: MosaicTile[] = [
  {
    id: 'apropos',
    label: 'Filière manioc',
    sublabel: 'Activité agricole phare',
    targetSection: 'apropos',
    variant: 'dark',
    icon: 'sprout',
  },
  {
    id: 'galerie',
    label: 'Cultures & Élevage',
    sublabel: 'Plantain, maïs & poulets',
    targetSection: 'galerie',
    variant: 'light',
    icon: 'field',
  },
  {
    id: 'epices',
    label: 'Nos épices (80 g)',
    sublabel: 'Poulet, poisson & bœuf',
    targetSection: 'epices',
    variant: 'meadow',
    icon: 'mortar',
  },
  {
    id: 'contact',
    label: 'Nous contacter',
    sublabel: 'Commandes & partenariats',
    targetSection: 'contact',
    variant: 'dark',
    icon: 'mail',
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
    case 'field':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect
            x="8"
            y="11"
            width="32"
            height="26"
            rx="3"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M9 31L18 22L26 29L32 23L39 30"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="17" cy="18" r="2.2" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      );
    case 'mail':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect
            x="9"
            y="13"
            width="30"
            height="22"
            rx="3"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M10 15L24 26L38 15"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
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
      aria-label="Accès rapide Green Hand COOP CA"
      className="relative z-20 bg-[#EEF4E8]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="-mt-8 grid grid-cols-2 overflow-hidden rounded-2xl border border-[#0E3F1E]/18 shadow-xl lg:grid-cols-4">
          {MOSAIC_TILES.map((tile, idx) => {
            const styleClass =
              tile.variant === 'dark'
                ? 'bg-gradient-to-br from-[#0E3F1E] to-[#082312] text-white hover:from-[#144F27] hover:to-[#0C3119]'
                : tile.variant === 'meadow'
                  ? 'bg-gradient-to-br from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] text-white hover:from-[#64B833] hover:to-[#134D26]'
                  : 'bg-[#DFECD6] text-[#0E3F1E] hover:bg-[#D2E4C6]';

            const sublabelClass =
              tile.variant === 'light' ? 'text-[#2C4D37]' : 'text-white/85';

            const iconClass =
              tile.variant === 'light'
                ? 'text-[#3A7D23]'
                : tile.variant === 'meadow'
                  ? 'text-[#ECF9D6]'
                  : 'text-[#CBE86B]';

            return (
              <motion.button
                key={tile.id}
                type="button"
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ y: -2 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onNavigateSection(tile.targetSection)}
                className={`group flex flex-col items-start justify-between p-5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B8924A] ${styleClass}`}
              >
                <TileGlyph
                  icon={tile.icon}
                  className={`h-8 w-8 transition-transform duration-200 group-hover:scale-110 ${iconClass}`}
                />
                <div className="mt-4">
                  <p className="font-display text-sm font-semibold leading-snug sm:text-base">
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
