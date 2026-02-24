// User types
export interface User {
  _id: string;
  clerkId: string;
  email: string;
  name: string;
  fplId?: string;
  onboardingComplete: boolean;
  createdAt: number;
}

// FPL Team types
export interface FPLTeam {
  _id: string;
  userId: string;
  fplId: string;
  managerName: string;
  teamName: string;
  currentGW: number;
  totalPoints: number;
  overallRank: number;
  teamValue: number;
  bank: number;
  lastUpdated: number;
}

// Player types
export interface Player {
  _id: string;
  fplPlayerId: number;
  name: string;
  position: string;
  team: string;
  price: number;
  totalPoints: number;
  form: string;
  selectedByPercent: number;
  lastUpdated: number;
}

export interface UserPlayer {
  _id: string;
  userId: string;
  fplPlayerId: number;
  position: string;
  isCaptain: boolean;
  isViceCaptain: boolean;
  multiplier: number;
  gameweek: number;
  points: number;
}

// Chat types
export interface ChatSession {
  _id: string;
  userId: string;
  sessionId: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}

export interface ChatMessage {
  _id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

// Auth types
export interface AuthUser extends User {
  team?: FPLTeam;
}

// Form types
export interface FPLConnectionForm {
  fplId: string;
}

export interface SignInForm {
  email: string;
  password: string;
}

export interface SignUpForm {
  email: string;
  password: string;
  name: string;
}

// API Response types
export interface FPLApiResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export interface PlayerPosition {
  position: 'GK' | 'DEF' | 'MID' | 'FWD';
  players: UserPlayer[];
}