"use client";

import { useEffect } from "react";
import { ThemeId } from "@/types/settings";
import { LS_THEME, DEFAULT_THEME } from "@/types/settings";

interface ThemeProviderProps {
  children: React.ReactNode;
}

/** Maps ThemeId → CSS variable values applied to :root */
const THEME_VARS: Record<ThemeId, Record<string, string>> = {
  turf: {
    "--accent-primary": "#1e6f4c",
    "--accent-secondary": "#e7a33e",
    "--accent-glow": "rgba(30,111,76,0.25)",
    "--app-bg": "#0b0e11",
    "--surface": "rgba(255,255,255,0.04)",
    "--surface-raised": "rgba(255,255,255,0.07)",
    "--border-theme": "rgba(255,255,255,0.08)",
  },
  default: {
    "--accent-primary": "#7c3aed",
    "--accent-secondary": "#a855f7",
    "--accent-glow": "rgba(124,58,237,0.25)",
    "--app-bg": "#060d08",
    "--surface": "rgba(255,255,255,0.04)",
    "--surface-raised": "rgba(255,255,255,0.07)",
    "--border-theme": "rgba(255,255,255,0.08)",
  },
  "bubble-gum": {
    "--accent-primary": "#ec4899",
    "--accent-secondary": "#f43f5e",
    "--accent-glow": "rgba(236,72,153,0.25)",
    "--app-bg": "#110610",
    "--surface": "rgba(236,72,153,0.06)",
    "--surface-raised": "rgba(236,72,153,0.10)",
    "--border-theme": "rgba(236,72,153,0.15)",
  },
  ocean: {
    "--accent-primary": "#0284c7",
    "--accent-secondary": "#06b6d4",
    "--accent-glow": "rgba(2,132,199,0.25)",
    "--app-bg": "#03080f",
    "--surface": "rgba(2,132,199,0.06)",
    "--surface-raised": "rgba(2,132,199,0.10)",
    "--border-theme": "rgba(2,132,199,0.15)",
  },
  neon: {
    "--accent-primary": "#00ffff",
    "--accent-secondary": "#ff00ff",
    "--accent-glow": "rgba(0,255,255,0.2)",
    "--app-bg": "#03030a",
    "--surface": "rgba(0,255,255,0.05)",
    "--surface-raised": "rgba(0,255,255,0.09)",
    "--border-theme": "rgba(0,255,255,0.12)",
  },
  mono: {
    "--accent-primary": "#9ca3af",
    "--accent-secondary": "#6b7280",
    "--accent-glow": "rgba(156,163,175,0.2)",
    "--app-bg": "#080808",
    "--surface": "rgba(255,255,255,0.04)",
    "--surface-raised": "rgba(255,255,255,0.07)",
    "--border-theme": "rgba(255,255,255,0.09)",
  },
  glass: {
    "--accent-primary": "rgba(255,255,255,0.85)",
    "--accent-secondary": "rgba(255,255,255,0.55)",
    "--accent-glow": "rgba(255,255,255,0.1)",
    "--app-bg": "#07070f",
    "--surface": "rgba(255,255,255,0.06)",
    "--surface-raised": "rgba(255,255,255,0.10)",
    "--border-theme": "rgba(255,255,255,0.14)",
  },
  gamified: {
    "--accent-primary": "#22c55e",
    "--accent-secondary": "#3b82f6",
    "--accent-glow": "rgba(34,197,94,0.25)",
    "--app-bg": "#030b05",
    "--surface": "rgba(34,197,94,0.06)",
    "--surface-raised": "rgba(34,197,94,0.10)",
    "--border-theme": "rgba(34,197,94,0.14)",
  },
};

function applyTheme(theme: ThemeId) {
  const vars = THEME_VARS[theme] ?? THEME_VARS.turf;
  const root = document.documentElement;
  for (const [prop, value] of Object.entries(vars)) {
    root.style.setProperty(prop, value);
  }
  root.setAttribute("data-theme", theme);
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  useEffect(() => {
    // Read theme from localStorage and apply immediately
    const stored = (localStorage.getItem(LS_THEME) as ThemeId | null) ?? DEFAULT_THEME;
    applyTheme(stored);

    // Listen for storage changes (e.g. from ThemeSelector in the same tab via custom event)
    const handler = (e: CustomEvent<ThemeId>) => {
      applyTheme(e.detail);
    };
    window.addEventListener("fpl-theme-change" as never, handler as EventListener);
    return () => window.removeEventListener("fpl-theme-change" as never, handler as EventListener);
  }, []);

  return <>{children}</>;
}

/** Call this after persisting a new theme in localStorage to trigger live update */
export function dispatchThemeChange(theme: ThemeId) {
  window.dispatchEvent(new CustomEvent("fpl-theme-change", { detail: theme }));
}
