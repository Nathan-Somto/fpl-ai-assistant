'use client';

import { motion } from 'framer-motion';
import type { OnboardingOption } from '@/types/onboarding';
import { stagger, itemVariants, springTab, StepHeading, ContinueButton } from './shared';

export function SingleSelectStep({
  eyebrow,
  question,
  options,
  value,
  onChange,
  onNext,
}: {
  eyebrow: string;
  question: string;
  options: OnboardingOption[];
  value: string | null;
  onChange: (id: string) => void;
  onNext: () => void;
}) {
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8">
      <StepHeading eyebrow={eyebrow} question={question} />

      <motion.div variants={itemVariants} className="divide-y divide-border-theme">
        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className="flex w-full items-center gap-3 py-4 text-left"
            >
              <span className="relative flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border-theme">
                {active && (
                  <motion.span
                    layoutId="single-select-dot"
                    transition={springTab}
                    className="h-2 w-2 rounded-full bg-accent-primary"
                  />
                )}
              </span>
              <span className="flex-1">
                <span className={`block text-sm font-medium ${active ? 'text-white' : 'text-white/70'}`}>
                  {opt.label}
                </span>
                {opt.description && (
                  <span className="mt-0.5 block text-xs text-white/40">{opt.description}</span>
                )}
              </span>
            </button>
          );
        })}
      </motion.div>

      <ContinueButton onClick={onNext} disabled={!value} />
    </motion.div>
  );
}

export function MultiSelectStep({
  eyebrow,
  question,
  hint,
  options,
  values,
  onToggle,
  onNext,
  requireAtLeastOne,
}: {
  eyebrow: string;
  question: string;
  hint?: string;
  options: OnboardingOption[];
  values: string[];
  onToggle: (id: string) => void;
  onNext: () => void;
  requireAtLeastOne?: boolean;
}) {
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8">
      <StepHeading eyebrow={eyebrow} question={question} hint={hint} />

      <motion.div variants={itemVariants} className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = values.includes(opt.id);
          return (
            <motion.button
              key={opt.id}
              type="button"
              onClick={() => onToggle(opt.id)}
              whileTap={{ scale: 0.96 }}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                active
                  ? 'border-accent-primary bg-accent-primary text-white'
                  : 'border-border-theme text-white/60 hover:border-white/25'
              }`}
            >
              {opt.label}
            </motion.button>
          );
        })}
      </motion.div>

      <ContinueButton onClick={onNext} disabled={requireAtLeastOne && values.length === 0} />
    </motion.div>
  );
}
