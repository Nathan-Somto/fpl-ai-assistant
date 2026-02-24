"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { DEFAULT_ASSISTANT_NAME } from "@/types/settings";

interface AssistantNameInputProps {
  value: string;
  onChange: (name: string) => void;
  onToast: (msg: string, type?: "success" | "error") => void;
}

const MAX_LENGTH = 30;

export function AssistantNameInput({ value, onChange, onToast }: AssistantNameInputProps) {
  const [draft, setDraft] = useState(value);

  const isDirty = draft.trim() !== value.trim();

  const handleChange = (v: string) => {
    if (v.length > MAX_LENGTH) return;
    setDraft(v);
  };

  const handleSave = () => {
    const saved = draft.trim() || DEFAULT_ASSISTANT_NAME;
    setDraft(saved);
    onChange(saved);
    onToast("Assistant name updated \u2713");
  };

  const handleReset = () => {
    setDraft(DEFAULT_ASSISTANT_NAME);
    onChange(DEFAULT_ASSISTANT_NAME);
    onToast("Assistant name reset \u2713");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
  };

  return (
    <div className="space-y-2">
      <div className="relative flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="FPL Assistant"
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-accent-primary/50 focus:ring-1 focus:ring-accent-primary/30"
        />
        <button
          onClick={handleReset}
          title="Reset to default"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/40 transition-colors hover:bg-white/8 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-white/30">
          {draft.length}/{MAX_LENGTH} characters
        </span>
        {isDirty && (
          <button
            onClick={handleSave}
            className="rounded-lg px-3 py-1 text-xs font-medium text-white transition-opacity hover:opacity-80"
            style={{ background: "var(--accent-primary)" }}
          >
            Save
          </button>
        )}
      </div>
    </div>
  );
}
