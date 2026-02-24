"use client";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

interface Props {
  onClick: () => void;
  unreadCount?: number;
}

export function FloatingChatButton({ onClick, unreadCount = 0 }: Props) {
  return (
    <motion.button
      onClick={onClick}
      aria-label="Open AI Assistant"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      style={{ background: "linear-gradient(to bottom right, var(--accent-primary), color-mix(in srgb, var(--accent-primary) 60%, black))" }}
      className="
        fixed bottom-20 right-4 z-50
        w-14 h-14 rounded-full
        border border-white/20
        shadow-lg
        flex items-center justify-center
        focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary
      "
    >
      <MessageCircle className="w-6 h-6 text-white" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 border-2 border-[#060d08] flex items-center justify-center text-[10px] font-black text-white">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </motion.button>
  );
}
