export interface OnboardingOption {
  id: string;
  label: string;
  description?: string;
}

export const EXPERIENCE_LEVELS: OnboardingOption[] = [
  { id: "first-season", label: "First season", description: "New to FPL this year" },
  { id: "casual", label: "Casual manager", description: "Play for fun, check in most weeks" },
  { id: "competitive", label: "Competitive manager", description: "Chasing mini-league bragging rights" },
  { id: "elite", label: "Elite manager", description: "Top 100k calibre, deep in the stats" },
];

export const SEASON_GOALS: OnboardingOption[] = [
  { id: "rank", label: "Improve my overall rank" },
  { id: "mini-league", label: "Win my mini league" },
  { id: "learn", label: "Learn FPL strategy" },
  { id: "top-100k", label: "Finish in the Top 100k" },
  { id: "fun", label: "Just have fun" },
];

export const FOCUS_AREAS: OnboardingOption[] = [
  { id: "transfers", label: "Transfers" },
  { id: "captaincy", label: "Captain picks" },
  { id: "chips", label: "Chip strategy" },
  { id: "team-analysis", label: "Team analysis" },
  { id: "fixtures", label: "Fixture planning" },
  { id: "differentials", label: "Differentials" },
  { id: "budget", label: "Budget management" },
  { id: "weekly-summaries", label: "Weekly summaries" },
];

export const RISK_PROFILES: OnboardingOption[] = [
  { id: "conservative", label: "Conservative", description: "“Roll the transfer.”" },
  { id: "balanced", label: "Balanced", description: "A measured mix of safe and bold" },
  { id: "aggressive", label: "Aggressive", description: "“Take a -4 to target the fixture swing.”" },
];

export const NOTIFICATION_PREFS: OnboardingOption[] = [
  { id: "deadlines", label: "Before deadlines" },
  { id: "injuries", label: "Injury news" },
  { id: "price-changes", label: "Price changes" },
  { id: "weekly-summary", label: "Weekly summary" },
  { id: "captain-reminders", label: "Captain reminders" },
];

export interface OnboardingAnswers {
  fplId: string | null;
  experienceLevel: string | null;
  seasonGoal: string | null;
  focusAreas: string[];
  riskProfile: string | null;
  notificationPrefs: string[];
  favoriteClub: number | null;
}

export const INITIAL_ONBOARDING_ANSWERS: OnboardingAnswers = {
  fplId: null,
  experienceLevel: null,
  seasonGoal: null,
  focusAreas: [],
  riskProfile: "balanced",
  notificationPrefs: [],
  favoriteClub: null,
};
