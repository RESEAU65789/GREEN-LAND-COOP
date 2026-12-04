import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BRAND_LOGO, BRAND_NAME } from '../data/greenlandContent';

export function IntroPreloader() {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => !shouldReduceMotion);

  useEffect(() => {
    if (shouldReduceMotion) {
      setVisible(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 950);

    return () => window.clearTimeout(timer);
  }, [shouldReduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          aria-hidden="true"
          onClick={() => setVisible(false)}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-[#061F0E] px-6"
        >
          {/* Subtle sunlit radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(203,232,107,0.14)_0%,rgba(14,63,30,0.45)_45%,transparent_75%)]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center text-center"
          >
            <div className="rounded-full bg-[radial-gradient(ellipse_at_center,rgba(244,247,239,0.72)_0%,rgba(203,232,107,0.16)_55%,transparent_78%)] p-5">
              <img
                src={BRAND_LOGO}
                alt={BRAND_NAME}
                className="h-28 w-auto object-contain drop-shadow-[0_12px_28px_rgba(6,31,14,0.45)] sm:h-36"
              />
            </div>

            {/* Signature growing stem beneath logo */}
            <svg viewBox="0 0 140 20" fill="none" className="mt-2 h-4 w-32 overflow-visible">
              <motion.path
                d="M6 12 C46 12, 88 12, 126 8"
                stroke="#CBE86B"
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M122 8.5 C124 3, 132 1.5, 138 3 C135.5 8.5, 128 11, 122 8.5 Z"
                fill="#59A92C"
                style={{ transformOrigin: '122px 8.5px' }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>

            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.22 }}
              className="mt-2 font-display text-sm font-bold tracking-[0.16em] text-[#EDF3E8] uppercase sm:text-base"
            >
              {BRAND_NAME}
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
