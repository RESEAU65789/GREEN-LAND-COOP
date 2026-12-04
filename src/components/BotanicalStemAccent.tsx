import { motion, useReducedMotion } from 'motion/react';

interface BotanicalStemAccentProps {
  variant?: 'light' | 'dark';
  align?: 'left' | 'center';
  className?: string;
}

/**
 * Effet signature GREEN HAND : une tige fine qui pousse progressivement
 * suivie d'une feuille discrète évoquant la croissance naturelle.
 */
export function BotanicalStemAccent({
  variant = 'light',
  align = 'left',
  className = '',
}: BotanicalStemAccentProps) {
  const shouldReduceMotion = useReducedMotion();

  const stemStroke = variant === 'dark' ? '#CBE86B' : '#59A92C';
  const leafFill = variant === 'dark' ? '#CBE86B' : '#3A7D23';
  const accentDot = variant === 'dark' ? '#59A92C' : '#0E3F1E';

  return (
    <div
      aria-hidden="true"
      className={`flex items-center ${align === 'center' ? 'justify-center' : 'justify-start'} ${className}`}
    >
      <svg
        viewBox="0 0 132 24"
        fill="none"
        className="h-5 w-28 overflow-visible sm:h-6 sm:w-32"
      >
        {/* Fine growing stem */}
        <motion.path
          d="M2 16 C34 16, 68 15, 102 12 C110 11.2, 117 9.5, 122 6.5"
          stroke={stemStroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={shouldReduceMotion ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.4 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Delicate emerging primary leaf */}
        <motion.path
          d="M106 11.5 C109 4, 120 2, 128 3.5 C125 11, 115 14.5, 106 11.5 Z"
          fill={leafFill}
          fillOpacity="0.9"
          style={{ transformOrigin: '106px 11.5px' }}
          initial={shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.45, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Secondary tiny bud */}
        <motion.path
          d="M84 14.2 C82 9.5, 86.5 6.5, 92 7.5 C90.5 12, 87 14.5, 84 14.2 Z"
          stroke={stemStroke}
          strokeWidth="1.15"
          fill={accentDot}
          fillOpacity="0.18"
          style={{ transformOrigin: '84px 14.2px' }}
          initial={shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.4, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
    </div>
  );
}
