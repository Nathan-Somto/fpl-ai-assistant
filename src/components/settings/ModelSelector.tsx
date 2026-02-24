"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AnthropicModel, MODEL_OPTIONS } from "@/types/settings";

interface ModelSelectorProps {
  selectedModel: AnthropicModel;
  onSelect: (model: AnthropicModel) => void;
  onToast: (msg: string, type?: "success" | "error") => void;
}

const BADGE_COLORS: Record<string, string> = {
  "Most Capable": "accent",
  Recommended: "bg-emerald-500/20 text-emerald-300",
  Fastest: "bg-blue-500/20 text-blue-300",
};

export function ModelSelector({ selectedModel, onSelect, onToast }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = MODEL_OPTIONS.find((m) => m.id === selectedModel) ?? MODEL_OPTIONS[1];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (id: AnthropicModel) => {
    onSelect(id);
    setOpen(false);
    const model = MODEL_OPTIONS.find((m) => m.id === id);
    onToast(`Model updated to ${model?.name} ✓`);
  };

  return (
    <div ref={ref} className="relative">
      {/* Trigger */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-white/8"
      >
        <div className="flex items-center gap-2.5">
          <span className="text-white/90">{current.name}</span>
          {current.badge && (
            <span
              className="rounded-md px-1.5 py-0.5 text-xs font-medium"
              style={
                (BADGE_COLORS[current.badge] ?? "") === "accent"
                  ? { background: "color-mix(in srgb, var(--accent-primary) 20%, transparent)", color: "var(--accent-primary)" }
                  : undefined
              }
            >
              {current.badge}
            </span>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 text-white/40 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.12 }}
            className="absolute left-0 right-0 top-full z-20 mt-1.5 overflow-hidden rounded-xl border border-border-theme bg-surface-raised shadow-2xl"
          >
            {MODEL_OPTIONS.map((model) => {
              const isActive = model.id === selectedModel;
              return (
                <button
                  key={model.id}
                  onClick={() => handleSelect(model.id)}
                  className="flex w-full items-start justify-between px-4 py-3 text-left transition-colors hover:bg-white/6 first:pt-3.5 last:pb-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-medium ${isActive ? "text-white" : "text-white/70"}`}>
                        {model.name}
                      </span>
                      {model.badge && (
                        <span
                          className="rounded-md px-1.5 py-0.5 text-xs font-medium"
                          style={
                            (BADGE_COLORS[model.badge] ?? "") === "accent"
                              ? { background: "color-mix(in srgb, var(--accent-primary) 20%, transparent)", color: "var(--accent-primary)" }
                              : undefined
                          }
                        >
                          {model.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-white/35">{model.description}</p>
                  </div>
                  {isActive && <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
