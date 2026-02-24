"use client";

import { Check } from "lucide-react";
import { ThemeId, THEME_PRESETS } from "@/types/settings";
import { dispatchThemeChange } from "../providers/ThemeProvider";

interface ThemeSelectorProps {
  activeTheme: ThemeId;
  onSelect: (theme: ThemeId) => void;
  onToast: (msg: string, type?: "success" | "error") => void;
}

export function ThemeSelector({ activeTheme, onSelect, onToast }: ThemeSelectorProps) {
  const handleSelect = (id: ThemeId) => {
    onSelect(id);
    const preset = THEME_PRESETS.find((t) => t.id === id);
    onToast(`Theme changed to ${preset?.name} ✓`);
  };

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {THEME_PRESETS.map((preset) => {
        const isActive = preset.id === activeTheme;
        return (
          <button
            key={preset.id}
            onClick={() => handleSelect(preset.id)}
            className={`group relative flex flex-col items-center gap-2 rounded-xl border p-3 text-left transition-all ${
              isActive
                ? "border-white/25 bg-white/8"
                : "border-white/8 bg-white/3 hover:border-white/15 hover:bg-white/6"
            }`}
          >
            {/* Color swatch */}
            <div
              className="h-8 w-full rounded-lg"
              style={{
                background:
                  preset.id === "glass"
                    ? "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)"
                    : preset.id === "neon"
                    ? "linear-gradient(135deg, #00ffff 0%, #ff00ff 100%)"
                    : `linear-gradient(135deg, ${preset.primaryColor} 0%, ${preset.secondaryColor} 100%)`,
              }}
            />

            <div className="w-full">
              <p className="text-xs font-medium text-white/80 truncate">{preset.name}</p>
              <p className="text-xs text-white/35 truncate">{preset.description}</p>
            </div>

            {isActive && (
              <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                <Check className="h-3 w-3 text-white" />
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
