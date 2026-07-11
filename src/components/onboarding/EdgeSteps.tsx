'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { fplApiClient } from '@/services/fpl';
import { FplAssistLogo } from '@/components/shared/FplAssistLogo';
import type { OnboardingAnswers } from '@/types/onboarding';
import { stagger, itemVariants, StepHeading, ContinueButton } from './shared';

export function WelcomeStep({ onNext }: { onNext: () => void }) {
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8 text-center">
      <motion.div variants={itemVariants} className="flex justify-center">
        <FplAssistLogo variant="icon" iconSize={40} />
      </motion.div>
      <motion.div variants={itemVariants} className="space-y-3">
        <h1 className="font-display text-3xl font-bold text-white">Your personal FPL analyst</h1>
        <p className="text-sm leading-relaxed text-white/50">
          Personalized transfer advice, captain calls, and weekly insight — built around your own team.
        </p>
      </motion.div>
      <ContinueButton label="Get Started" onClick={onNext} />
    </motion.div>
  );
}

interface ClubOption {
  code: number;
  name: string;
}

export function ClubStep({
  value,
  onChange,
  onNext,
}: {
  value: number | null;
  onChange: (code: number | null) => void;
  onNext: () => void;
}) {
  const [teams, setTeams] = useState<ClubOption[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fplApiClient.getBootstrapStatic().then((res) => {
      if (!cancelled && res.data) {
        setTeams(res.data.teams.map((t) => ({ code: t.code, name: t.name })));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8">
      <StepHeading eyebrow="Optional" question="Do you support a Premier League club?" />

      <motion.div variants={itemVariants} className="grid grid-cols-4 gap-3">
        {teams
          ? teams.map((team) => (
              <button
                key={team.code}
                type="button"
                aria-label={team.name}
                onClick={() => onChange(value === team.code ? null : team.code)}
                className={`flex aspect-square items-center justify-center rounded-lg border transition-colors ${
                  value === team.code ? 'border-accent-primary bg-accent-primary/10' : 'border-border-theme hover:border-white/25'
                }`}
              >
                <Image
                  src={`https://resources.premierleague.com/premierleague/badges/t${team.code}.png`}
                  alt={team.name}
                  width={26}
                  height={26}
                  unoptimized
                />
              </button>
            ))
          : Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-square animate-pulse rounded-lg border border-border-theme" />
            ))}
      </motion.div>

      <ContinueButton label={value ? 'Continue' : 'Skip'} onClick={onNext} />
    </motion.div>
  );
}

export function FinishStep({ answers, clerkId }: { answers: OnboardingAnswers; clerkId: string | undefined }) {
  const completeOnboarding = useMutation(api.users.completeOnboarding);
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const minDelay = new Promise((resolve) => setTimeout(resolve, 900));

    const run = async () => {
      if (!clerkId) return;
      try {
        await completeOnboarding({
          clerkId,
          fplId: answers.fplId ?? undefined,
          experienceLevel: answers.experienceLevel ?? undefined,
          seasonGoal: answers.seasonGoal ?? undefined,
          focusAreas: answers.focusAreas,
          riskProfile: answers.riskProfile ?? undefined,
          notificationPrefs: answers.notificationPrefs,
          favoriteClub: answers.favoriteClub ?? undefined,
        });
      } catch (err) {
        console.error('Failed to complete onboarding:', err);
        if (!cancelled) setFailed(true);
        return;
      }
      await minDelay;
      if (!cancelled) router.push('/dashboard');
    };

    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clerkId]);

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6 py-16 text-center">
      {!failed ? (
        <>
          <motion.div variants={itemVariants} className="flex justify-center">
            <span className="live-pulse h-2 w-2 rounded-full bg-accent-primary" />
          </motion.div>
          <motion.p variants={itemVariants} className="font-display text-lg font-semibold text-white">
            Building your personal FPL analyst…
          </motion.p>
        </>
      ) : (
        <>
          <motion.p variants={itemVariants} className="text-sm text-offside">
            Something went wrong saving your preferences.
          </motion.p>
          <ContinueButton label="Continue to dashboard" onClick={() => router.push('/dashboard')} />
        </>
      )}
    </motion.div>
  );
}
