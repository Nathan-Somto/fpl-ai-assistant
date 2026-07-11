'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '@clerk/nextjs';
import { ChevronLeft } from 'lucide-react';
import type { ProcessedTeamData } from '@/services/fpl/types';
import {
  EXPERIENCE_LEVELS,
  SEASON_GOALS,
  FOCUS_AREAS,
  RISK_PROFILES,
  NOTIFICATION_PREFS,
  INITIAL_ONBOARDING_ANSWERS,
  type OnboardingAnswers,
} from '@/types/onboarding';
import { easeOut, slideVariants } from './shared';
import { WelcomeStep, ClubStep, FinishStep } from './EdgeSteps';
import { ConnectStep } from './ConnectStep';
import { SingleSelectStep, MultiSelectStep } from './SelectSteps';

const TOTAL_STEPS = 9;

export function OnboardingFlow() {
  const { user } = useUser();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [teamData, setTeamData] = useState<ProcessedTeamData | null>(null);
  const [answers, setAnswers] = useState<OnboardingAnswers>(INITIAL_ONBOARDING_ANSWERS);

  const goTo = (target: number) => {
    setDirection(target > step ? 1 : -1);
    setStep(target);
  };
  const next = () => goTo(Math.min(step + 1, TOTAL_STEPS));
  const back = () => goTo(Math.max(step - 1, 1));

  const update = <K extends keyof OnboardingAnswers>(key: K, value: OnboardingAnswers[K]) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const toggleInArray = (key: 'focusAreas' | 'notificationPrefs', id: string) => {
    setAnswers((prev) => ({
      ...prev,
      [key]: prev[key].includes(id) ? prev[key].filter((v) => v !== id) : [...prev[key], id],
    }));
  };

  const showChrome = step > 1 && step < TOTAL_STEPS;

  return (
    <div className="auth-ambient relative min-h-screen overflow-hidden bg-app-bg px-6 py-12 flex items-center justify-center">
      <div className="relative w-full max-w-90">
        {showChrome && (
          <div className="mb-8 flex items-center justify-between">
            <button
              type="button"
              onClick={back}
              aria-label="Back"
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/50 transition-colors hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono text-[11px] tracking-wider text-white/35">
              {String(step).padStart(2, '0')} / {String(TOTAL_STEPS).padStart(2, '0')}
            </span>
          </div>
        )}

        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={easeOut}
          >
            {step === 1 && <WelcomeStep onNext={next} />}

            {step === 2 && (
              <ConnectStep
                fplId={answers.fplId}
                teamData={teamData}
                onConnected={(fplId, data) => {
                  update('fplId', fplId);
                  setTeamData(data);
                }}
                onNext={next}
                onSkip={() => goTo(TOTAL_STEPS)}
              />
            )}

            {step === 3 && (
              <SingleSelectStep
                eyebrow="Step 3 of 9"
                question="How experienced are you at Fantasy Premier League?"
                options={EXPERIENCE_LEVELS}
                value={answers.experienceLevel}
                onChange={(id) => update('experienceLevel', id)}
                onNext={next}
              />
            )}

            {step === 4 && (
              <SingleSelectStep
                eyebrow="Step 4 of 9"
                question="What's your goal this season?"
                options={SEASON_GOALS}
                value={answers.seasonGoal}
                onChange={(id) => update('seasonGoal', id)}
                onNext={next}
              />
            )}

            {step === 5 && (
              <MultiSelectStep
                eyebrow="Step 5 of 9"
                question="What would you like the AI to focus on?"
                hint="Pick as many as you like."
                options={FOCUS_AREAS}
                values={answers.focusAreas}
                onToggle={(id) => toggleInArray('focusAreas', id)}
                onNext={next}
                requireAtLeastOne
              />
            )}

            {step === 6 && (
              <SingleSelectStep
                eyebrow="Step 6 of 9"
                question="What's your management style?"
                options={RISK_PROFILES}
                value={answers.riskProfile}
                onChange={(id) => update('riskProfile', id)}
                onNext={next}
              />
            )}

            {step === 7 && (
              <MultiSelectStep
                eyebrow="Step 7 of 9"
                question="When should we notify you?"
                hint="Optional — you can change this later."
                options={NOTIFICATION_PREFS}
                values={answers.notificationPrefs}
                onToggle={(id) => toggleInArray('notificationPrefs', id)}
                onNext={next}
              />
            )}

            {step === 8 && (
              <ClubStep
                value={answers.favoriteClub}
                onChange={(code) => update('favoriteClub', code)}
                onNext={next}
              />
            )}

            {step === 9 && <FinishStep answers={answers} clerkId={user?.id} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
