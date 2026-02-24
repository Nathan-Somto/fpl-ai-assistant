"use client";

import { useEffect, useRef } from "react";
import type { Message } from "@/types/chat";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";

interface Props {
  messages: Message[];
  input: string;
  onInputChange: (v: string) => void;
  onSend: () => void;
  isLoading: boolean;
  onRegenerate?: (id: string) => void;
  onEditMessage?: (id: string, content: string) => void;
}

export function ChatView({ messages, input, onInputChange, onSend, isLoading, onRegenerate, onEditMessage }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-4 min-h-0">
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            message={msg}
            onRegenerate={onRegenerate}
            onEditMessage={onEditMessage}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Floating Input */}
      <ChatInput
        value={input}
        onChange={onInputChange}
        onSend={onSend}
        disabled={isLoading}
      />
    </div>
  );
}
