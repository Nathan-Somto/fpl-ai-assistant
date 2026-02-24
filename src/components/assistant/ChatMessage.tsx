"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, BarChart2, Copy, RefreshCw, Pencil, Check } from "lucide-react";
import type { Message } from "@/types/chat";

const TOOL_ICONS: Record<string, React.ReactNode> = {
  analyze: <Search className="w-3.5 h-3.5 text-purple-400" />,
  fixtures: <BarChart2 className="w-3.5 h-3.5 text-blue-400" />,
};

function ToolCallBubble({ calls }: { calls: Message["toolCalls"] }) {
  if (!calls?.length) return null;
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-white/10 bg-white/3 px-3 py-2.5 mb-2 w-fit max-w-[85%]">
      {calls.map((t, i) => (
        <div key={i} className="flex items-center gap-2">
          {TOOL_ICONS[t.name] ?? <Search className="w-3.5 h-3.5 text-white/30" />}
          <span className="text-[11px] text-white/50 capitalize">
            {t.name.replace(/_/g, " ")}…
          </span>
        </div>
      ))}
    </div>
  );
}

function LoadingDots() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-tl-sm bg-white/8 border border-white/8 w-fit">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-white/40"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

function ActionBar({
  actions,
  visible,
  align,
}: {
  actions: Array<{ icon: React.ReactNode; label: string; onClick: () => void; active?: boolean }>;
  visible: boolean;
  align: "left" | "right";
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.12 }}
          className={`flex items-center gap-0.5 mt-1 ${
            align === "right" ? "justify-end" : "justify-start"
          }`}
        >
          {actions.map((a) => (
            <button
              key={a.label}
              onClick={a.onClick}
              title={a.label}
              className={`
                flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium
                transition-colors duration-100
                ${
                  a.active
                    ? "text-emerald-400 bg-emerald-500/10"
                    : "text-white/30 hover:text-white/70 hover:bg-white/5"
                }
              `}
            >
              {a.icon}
              <span>{a.label}</span>
            </button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface MessageProps {
  message: Message;
  onRegenerate?: (id: string) => void;
  onEditMessage?: (id: string, content: string) => void;
}

export function ChatMessage({ message, onRegenerate, onEditMessage }: MessageProps) {
  const isUser = message.role === "user";
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const assistantActions = [
    {
      icon: copied
        ? <Check className="w-3 h-3" />
        : <Copy className="w-3 h-3" />,
      label: copied ? "Copied" : "Copy",
      onClick: handleCopy,
      active: copied,
    },
    {
      icon: <RefreshCw className="w-3 h-3" />,
      label: "Regenerate",
      onClick: () => onRegenerate?.(message.id),
    },
  ];

  const userActions = [
    {
      icon: copied
        ? <Check className="w-3 h-3" />
        : <Copy className="w-3 h-3" />,
      label: copied ? "Copied" : "Copy",
      onClick: handleCopy,
      active: copied,
    },
    {
      icon: <Pencil className="w-3 h-3" />,
      label: "Edit",
      onClick: () => onEditMessage?.(message.id, message.content),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`flex flex-col gap-0.5 ${
        isUser ? "items-end" : "items-start"
      }`}
    >
      <span className="text-[10px] text-white/25 px-1 font-medium">
        {isUser ? "You" : "Assistant"}
      </span>

      {!isUser && message.toolCalls && <ToolCallBubble calls={message.toolCalls} />}

      {message.isLoading ? (
        <LoadingDots />
      ) : (
        <div
          className={`
            px-4 py-3 rounded-2xl text-sm leading-relaxed max-w-[85%] whitespace-pre-wrap
            ${
              isUser
                ? "text-white rounded-tr-sm border border-white/20"
                : "bg-white/8 border border-white/8 text-white/90 rounded-tl-sm"
            }
          `}
          style={isUser ? { background: "linear-gradient(to bottom right, var(--accent-primary), color-mix(in srgb, var(--accent-primary) 60%, black))" } : undefined}
        >
          {message.content}
        </div>
      )}

      {/* Hover action bar */}
      {!message.isLoading && (
        <ActionBar
          actions={isUser ? userActions : assistantActions}
          visible={hovered}
          align={isUser ? "right" : "left"}
        />
      )}
    </motion.div>
  );
}
