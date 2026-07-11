'use client';

import { motion, type Transition, type Variants } from 'framer-motion';

export const easeOut: Transition = { duration: 0.25, ease: [0.16, 1, 0.3, 1] };
export const springTab: Transition = { type: 'spring', stiffness: 500, damping: 40, mass: 0.6 };

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: easeOut },
};

export const slideVariants: Variants = {
  enter: (direction: 1 | -1) => ({ opacity: 0, x: 24 * direction }),
  center: { opacity: 1, x: 0 },
  exit: (direction: 1 | -1) => ({ opacity: 0, x: -24 * direction }),
};

export function StepHeading({ eyebrow, question, hint }: { eyebrow: string; question: string; hint?: string }) {
  return (
    <motion.div variants={itemVariants} className="space-y-1.5">
      <p className="font-mono text-[11px] uppercase tracking-wider text-white/40">{eyebrow}</p>
      <h2 className="font-display text-xl font-bold text-white">{question}</h2>
      {hint && <p className="text-sm text-white/40">{hint}</p>}
    </motion.div>
  );
}

export function ContinueButton({
  label = 'Continue',
  loadingLabel,
  onClick,
  disabled,
  variants,
}: {
  label?: string;
  loadingLabel?: string;
  onClick: () => void;
  disabled?: boolean;
  variants?: Variants;
}) {
  return (
    <motion.button
      type="button"
      variants={variants ?? itemVariants}
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      className="w-full rounded-full bg-accent-primary py-3 text-sm font-semibold text-white transition-opacity disabled:opacity-40"
    >
      {disabled && loadingLabel ? loadingLabel : label}
    </motion.button>
  );
}

export function InlineError({ error }: { error: string }) {
  if (!error) return null;
  return (
    <motion.p
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={easeOut}
      className="overflow-hidden text-sm text-offside"
    >
      {error}
    </motion.p>
  );
}
