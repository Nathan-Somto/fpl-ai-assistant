'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { ExternalLink } from 'lucide-react';
import { fplApiClient } from '@/services/fpl';
import type { ProcessedTeamData } from '@/services/fpl/types';
import { stagger, itemVariants, StepHeading, ContinueButton, InlineError } from './shared';

type Subview = 'choose' | 'input' | 'confirmed';

export function ConnectStep({
  fplId,
  teamData,
  onConnected,
  onNext,
  onSkip,
}: {
  fplId: string | null;
  teamData: ProcessedTeamData | null;
  onConnected: (fplId: string, teamData: ProcessedTeamData) => void;
  onNext: () => void;
  onSkip: () => void;
}) {
  const [subview, setSubview] = useState<Subview>(teamData ? 'confirmed' : 'choose');
  const [inputValue, setInputValue] = useState(fplId ?? '');
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState('');

  const validate = async () => {
    if (!inputValue || isNaN(Number(inputValue))) {
      setError('Enter a valid FPL ID — numbers only.');
      return;
    }
    setIsValidating(true);
    setError('');
    try {
      const result = await fplApiClient.getProcessedTeamData(parseInt(inputValue, 10));
      if (result.error || !result.data) {
        setError('Team not found — check your ID and try again.');
        return;
      }
      onConnected(inputValue, result.data);
      setSubview('confirmed');
    } catch {
      setError('Something went wrong — check your connection and try again.');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {subview === 'choose' && (
        <motion.div
          key="choose"
          variants={stagger}
          initial="hidden"
          animate="show"
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className="space-y-8"
        >
          <StepHeading eyebrow="Step 2 of 9" question="How would you like to get started?" />

          <motion.div variants={itemVariants} className="space-y-3">
            <button
              type="button"
              onClick={() => setSubview('input')}
              className="w-full rounded-full bg-accent-primary py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Connect my FPL Team ID
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="w-full text-center text-sm text-white/40 hover:text-white/60 transition-colors"
            >
              I&apos;ll do it later — limited experience
            </button>
          </motion.div>
        </motion.div>
      )}

      {subview === 'input' && (
        <motion.div
          key="input"
          variants={stagger}
          initial="hidden"
          animate="show"
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className="space-y-8"
        >
          <StepHeading eyebrow="Connect your team" question="What's your FPL Team ID?" />

          <motion.div variants={itemVariants} className="space-y-2">
            <input
              type="text"
              inputMode="numeric"
              placeholder="e.g. 123456"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isValidating}
              className="w-full border-0 border-b border-border-theme bg-transparent px-0 py-2.5 text-center font-mono text-lg tracking-widest text-white placeholder-white/25 outline-none transition-colors focus:border-accent-primary disabled:opacity-50"
            />
            <p className="text-xs text-white/35">
              Find it at{' '}
              <a
                href="https://fantasy.premierleague.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-accent-primary hover:underline"
              >
                fantasy.premierleague.com
                <ExternalLink className="h-3 w-3" />
              </a>{' '}
              → Points, in the URL after /entry/
            </p>
          </motion.div>

          <InlineError error={error} />

          <ContinueButton
            label="Verify Team"
            loadingLabel="Validating…"
            onClick={validate}
            disabled={isValidating || !inputValue}
          />
        </motion.div>
      )}

      {subview === 'confirmed' && teamData && (
        <motion.div
          key="confirmed"
          variants={stagger}
          initial="hidden"
          animate="show"
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className="space-y-6"
        >
          <StepHeading eyebrow="Team found" question={teamData.teamName} hint={`Formation ${teamData.formation}`} />

          <motion.div variants={itemVariants} className="flex justify-center">
            {teamData.favouriteTeamCode ? (
              <Image
                src={`https://resources.premierleague.com/premierleague/badges/t${teamData.favouriteTeamCode}.png`}
                alt={teamData.favouriteTeamName ?? 'Club'}
                width={48}
                height={48}
                unoptimized
              />
            ) : (
              <span className="text-3xl">⚽</span>
            )}
          </motion.div>

          <motion.div variants={itemVariants} className="grid grid-cols-4 gap-2 text-center font-mono">
            {[
              { label: 'Points', value: teamData.points.toLocaleString() },
              { label: 'Rank', value: teamData.rank.toLocaleString() },
              { label: 'Value', value: `£${teamData.totalValue.toFixed(1)}m` },
              { label: 'Bank', value: `£${teamData.bank.toFixed(1)}m` },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-[10px] uppercase tracking-wider text-white/35">{label}</p>
                <p className="mt-0.5 text-sm text-white">{value}</p>
              </div>
            ))}
          </motion.div>

          <motion.p variants={itemVariants} className="text-center text-xs text-white/40">
            Captain <span className="text-white/75">{teamData.captain.web_name}</span> · Vice{' '}
            <span className="text-white/75">{teamData.viceCaptain.web_name}</span>
          </motion.p>

          <motion.div variants={itemVariants} className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setError('');
                setSubview('input');
              }}
              className="flex-1 rounded-full border border-border-theme py-3 text-sm font-medium text-white/70 transition-colors hover:border-white/25"
            >
              Wrong team
            </button>
            <button
              type="button"
              onClick={onNext}
              className="flex-1 rounded-full bg-accent-primary py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Continue
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
