"use client";

import { useState } from "react";
import { MessageSquare, Plus, Clock, Copy, Trash2, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Chat } from "@/types/chat";
import { SampleQuestions } from "./SampleQuestions";

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

interface Props {
  chats: Chat[];
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onSampleQuestion: (text: string) => void;
  onDuplicateChat?: (id: string) => void;
  onDeleteChat?: (id: string) => void;
  onExportChat?: (id: string) => void;
}

function ChatRow({
  chat,
  onSelect,
  onDuplicate,
  onDelete,
  onExport,
}: {
  chat: Chat;
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onExport: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        onClick={onSelect}
        className="w-full flex items-start ml-3 gap-3 px-4 py-3 hover:bg-white/4 transition-colors text-left pr-2"
      >
        
        <div className="flex-1 min-w-0 pr-16">
          <p className="text-sm text-white/80 font-medium truncate">{chat.title}</p>
          <p className="text-xs text-white/30 truncate mt-0.5">{chat.lastMessage}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0 text-white/20 absolute right-4 top-3">
          <AnimatePresence mode="wait">
            {hovered ? (
              <motion.div
                key="actions"
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 6 }}
                transition={{ duration: 0.12 }}
                className="flex items-center gap-0.5"
                onClick={(e) => e.stopPropagation()}
              >
                <ActionBtn icon={<Copy className="w-3.5 h-3.5" />} label="Duplicate" onClick={onDuplicate} />
                <ActionBtn icon={<Download className="w-3.5 h-3.5" />} label="Export" onClick={onExport} />
                <ActionBtn icon={<Trash2 className="w-3.5 h-3.5" />} label="Delete" onClick={onDelete} danger />
              </motion.div>
            ) : (
              <motion.div
                key="time"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.1 }}
                className="flex items-center gap-1"
              >
                <Clock className="w-3 h-3" />
                <span className="text-[10px]">{relativeTime(chat.timestamp)}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </button>
    </div>
  );
}

function ActionBtn({
  icon,
  label,
  onClick,
  danger = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`
        p-1.5 rounded-lg transition-colors duration-100
        ${
          danger
            ? "text-white/25 hover:text-red-400 hover:bg-red-500/10"
            : "text-white/25 hover:text-white/70 hover:bg-white/8"
        }
      `}
    >
      {icon}
    </button>
  );
}

export function ChatList({
  chats,
  onSelectChat,
  onNewChat,
  onSampleQuestion,
  onDuplicateChat,
  onDeleteChat,
  onExportChat,
}: Props) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <span className="text-sm font-bold text-white/80">My Chats</span>
        <button
          onClick={onNewChat}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors text-accent-secondary"
          style={{ background: "color-mix(in srgb, var(--accent-primary) 20%, transparent)", borderColor: "color-mix(in srgb, var(--accent-primary) 20%, transparent)" }}
        >
          <Plus className="w-3.5 h-3.5" />
          New Chat
        </button>
      </div>

      {/* Chat history — scrollable */}
      <div className="flex-1 overflow-y-auto scrollbar-thin min-h-0">
        {chats.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center px-6">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white/20" />
            </div>
            <div>
              <p className="text-white/50 text-sm font-semibold">No chats yet</p>
              <p className="text-white/25 text-xs mt-0.5">Ask a question to get started</p>
            </div>
          </div>
        ) : (
          <div className="py-2">
            {chats.map((chat) => (
              <ChatRow
                key={chat.id}
                chat={chat}
                onSelect={() => onSelectChat(chat.id)}
                onDuplicate={() => onDuplicateChat?.(chat.id)}
                onDelete={() => onDeleteChat?.(chat.id)}
                onExport={() => onExportChat?.(chat.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Sample questions — always visible */}
      <div className="border-t border-white/5">
        <SampleQuestions onSelect={onSampleQuestion} />
      </div>
    </div>
  );
}
