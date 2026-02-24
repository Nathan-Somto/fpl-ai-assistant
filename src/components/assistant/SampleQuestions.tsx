"use client";

import { Sparkles } from "lucide-react";
import { SAMPLE_QUESTIONS } from "@/types/chat";

const CATEGORY_COLOR: Record<string, string> = {
  team:      "text-emerald-400",
  captain:   "text-amber-400",
  transfers: "text-blue-400",
  chips:     "text-accent-primary",
};

interface Props {
  onSelect: (text: string) => void;
}

export function SampleQuestions({ onSelect }: Props) {
  return (
    <div className="px-4 pb-4">
      <div className="flex items-center gap-1.5 mb-3 mt-4">
        <Sparkles className="w-3.5 h-3.5 text-accent-primary/60" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">
          Sample Questions
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {SAMPLE_QUESTIONS.map((q) => (
          <button
            key={q.id}
            onClick={() => onSelect(q.text)}
            className="
              w-full text-left rounded-xl border border-white/8 bg-white/3
              hover:bg-white/6 hover:border-white/15
              px-3.5 py-2.5 text-sm text-white/70 hover:text-white
              transition-all duration-150 flex items-center justify-between gap-2
            "
          >
            <span>{q.text}</span>
            <span className={`text-[10px] font-bold uppercase shrink-0 ${CATEGORY_COLOR[q.category]}`}>
              {q.category}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
