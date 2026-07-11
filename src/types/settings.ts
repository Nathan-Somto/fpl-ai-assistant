export type ThemeId =
  | "turf"
  | "default"
  | "bubble-gum"
  | "ocean"
  | "neon"
  | "mono"
  | "glass"
  | "gamified";

export type AnthropicModel =
  | "claude-opus-4-5"
  | "claude-sonnet-4-5"
  | "claude-haiku-4-5";

export interface ThemePreset {
  id: ThemeId;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
  description: string;
}

export interface ModelOption {
  id: AnthropicModel;
  name: string;
  description: string;
  badge?: string;
}

export interface SettingsState {
  hasApiKey: boolean;
  selectedModel: AnthropicModel;
  assistantName: string;
  activeTheme: ThemeId;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "turf",
    name: "Turf",
    primaryColor: "#1e6f4c",
    secondaryColor: "#e7a33e",
    bgColor: "#0b0e11",
    description: "Pitch green & floodlight",
  },
  {
    id: "default",
    name: "Classic",
    primaryColor: "#7c3aed",
    secondaryColor: "#a855f7",
    bgColor: "#060d08",
    description: "Classic purple",
  },
  {
    id: "bubble-gum",
    name: "Bubble Gum",
    primaryColor: "#ec4899",
    secondaryColor: "#f43f5e",
    bgColor: "#0d0608",
    description: "Pink & red",
  },
  {
    id: "ocean",
    name: "Ocean",
    primaryColor: "#0284c7",
    secondaryColor: "#06b6d4",
    bgColor: "#060b0d",
    description: "Sky & cyan",
  },
  {
    id: "neon",
    name: "Neon Lights",
    primaryColor: "#00ffff",
    secondaryColor: "#ff00ff",
    bgColor: "#05050d",
    description: "Cyan & magenta",
  },
  {
    id: "mono",
    name: "Mono",
    primaryColor: "#6b7280",
    secondaryColor: "#9ca3af",
    bgColor: "#080808",
    description: "Grayscale",
  },
  {
    id: "glass",
    name: "Glassmorphism",
    primaryColor: "rgba(255,255,255,0.25)",
    secondaryColor: "rgba(255,255,255,0.15)",
    bgColor: "#0a0a12",
    description: "Frosted glass",
  },
  {
    id: "gamified",
    name: "Gamified",
    primaryColor: "#22c55e",
    secondaryColor: "#3b82f6",
    bgColor: "#060d08",
    description: "Green & blue",
  },
];

export const MODEL_OPTIONS: ModelOption[] = [
  {
    id: "claude-opus-4-5",
    name: "Claude Opus 4.5",
    description: "Most capable, best for complex analysis",
    badge: "Most Capable",
  },
  {
    id: "claude-sonnet-4-5",
    name: "Claude Sonnet 4.5",
    description: "Balanced performance and speed",
    badge: "Recommended",
  },
  {
    id: "claude-haiku-4-5",
    name: "Claude Haiku 4.5",
    description: "Fastest responses, great for quick queries",
    badge: "Fastest",
  },
];

export const DEFAULT_ASSISTANT_NAME = "FPL Assist";
export const DEFAULT_MODEL: AnthropicModel = "claude-sonnet-4-5";
export const DEFAULT_THEME: ThemeId = "turf";

// localStorage keys
export const LS_API_KEY = "fpl_assistant_api_key";
export const LS_THEME = "fpl_assistant_theme";
export const LS_MODEL = "fpl_assistant_model";
export const LS_ASSISTANT_NAME = "fpl_assistant_name";
