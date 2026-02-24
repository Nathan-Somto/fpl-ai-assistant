"use client";

import { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, Loader2 } from "lucide-react";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder?: string;
}

const MAX_HEIGHT = 120; // px — after this, scroll appears

export function ChatInput({
  value,
  onChange,
  onSend,
  disabled = false,
  placeholder = "Ask anything about your FPL team…",
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
    el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim()) onSend();
    }
  };

  const canSend = !disabled && value.trim().length > 0;

  return (
    <div className="px-3 py-3 bg-app-bg">
      {/* Floating pill container */}
      <div
        className="
          flex items-end gap-2
          rounded-4xl border border-white/12
          bg-white/5
          px-3.5 py-2.5
          shadow-lg shadow-black/30
          focus-within:border-accent-primary/50 focus-within:bg-white/7
          transition-all duration-200
          max-w-[70%]
          mx-auto
        "
      >
        {/* Textarea grows inside the pill */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          rows={1}
          aria-label="Type your message"
          className="
            flex-1 h-full border-red-500 border resize-none bg-transparent border-none outline-none
            text-sm text-white placeholder-white/25
            leading-relaxed scrollbar-thin
            disabled:opacity-40
          "
        />

        {/* Send button — inside the pill, bottom-aligned */}
        <AnimatePresence mode="wait">
          {disabled ? (
            <motion.div
              key="loading"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              className="shrink-0 w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "color-mix(in srgb, var(--accent-primary) 30%, transparent)" }}
            >
              <Loader2 className="w-3.5 h-3.5 text-accent-secondary animate-spin" />
            </motion.div>
          ) : (
            <motion.button
              key="send"
              onClick={onSend}
              disabled={!canSend}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.88 }}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{
                scale: 1,
                opacity: canSend ? 1 : 0.3,
                backgroundColor: canSend ? "var(--accent-primary)" : "color-mix(in srgb, var(--accent-primary) 20%, transparent)",
              }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.15 }}
              aria-label="Send message"
              className="
                shrink-0 w-8 h-8 rounded-xl
                flex items-center justify-center
                disabled:cursor-not-allowed
              "
            >
              <ArrowUp className="w-3.5 h-3.5 text-white" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Hint */}
      <p className="text-[10px] text-white/15 text-center mt-1.5">
        Enter to send · Shift+Enter for new line
      </p>
    </div>
  );
}
