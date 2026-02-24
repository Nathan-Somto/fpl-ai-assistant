"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Maximize2, Minimize2, ChevronLeft } from "lucide-react";
import type { Chat, Message, SheetSize, ChatViewState } from "@/types/chat";
import { ChatList } from "./ChatList";
import { ChatView } from "./ChatView";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  fplId?: number | null;
}

let chatIdCounter = 0;
let msgIdCounter = 0;

function makeId(prefix: string) {
  return `${prefix}-${++chatIdCounter}-${Date.now()}`;
}

function makeMsgId() {
  return `msg-${++msgIdCounter}-${Date.now()}`;
}

// Sheet position variants for framer-motion
const SHEET_VARIANTS = {
  closed:  { y: "100%", transition: { duration: 0.22, ease: "easeIn"  as const } },
  half:    { y: "0%",   transition: { duration: 0.3,  ease: "easeOut" as const } },
  full:    { y: "0%",   transition: { duration: 0.25, ease: "easeInOut" as const } },
};

// Height classes for the sheet container
const SIZE_HEIGHT: Record<SheetSize, string> = {
  closed: "h-0",
  half:   "h-[82vh]",
  full:   "h-[100dvh]",
};

// Simulated AI response (stub — swap for real API stream)
async function fakeAIResponse(userMsg: string, _fplId?: number | null): Promise<string> {
  await new Promise((r) => setTimeout(r, 1200 + Math.random() * 600));
  const responses: Record<string, string> = {
    captain: "Based on the upcoming fixtures, Salah vs Brighton (H) looks best. His form (9.4 avg last 5) and home record make him the standout captain choice this week.",
    wildcard: "With 3 of your players injured and difficult fixtures ahead, this could be a good week. However, GW29 has a Double Gameweek — waiting could be more valuable.",
    transfer: "I'd suggest: Watkins → Haaland if you have the funds. Haaland has BUR(H), BRE(H) over the next 2 — nearly guaranteed returns.",
    differential: "Cunha (£6.5m, 4.8% ownership) has WHU(H), BUR(A) next 2. 3 goals in his last 5 games. Strong differential option.",
  };
  const lower = userMsg.toLowerCase();
  if (lower.includes("captain")) return responses.captain;
  if (lower.includes("wildcard") || lower.includes("chip")) return responses.wildcard;
  if (lower.includes("transfer")) return responses.transfer;
  if (lower.includes("differential")) return responses.differential;
  return `I've analysed your FPL team${_fplId ? ` (ID: ${_fplId})` : ""}. Based on current form, fixtures, and value metrics, here are my key recommendations:\n\n• Consider prioritising premium assets with DGW fixtures\n• Your bench value could be improved by £0.4m\n• 2 of your players have a difficulty >4 next GW\n\nWould you like me to go deeper on any of these?`;
}

export function ChatSheet({ isOpen, onClose, fplId }: Props) {
  const [size, setSize] = useState<SheetSize>("half");
  const [view, setView] = useState<ChatViewState>("list");
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [input, setInput] = useState("");
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  // Reset sheet to half-size when it opens
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isOpen) setSize("half");
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setSize("half");
    onClose();
  }, [onClose]);

  const toggleSize = () => setSize((s) => (s === "full" ? "half" : "full"));

  const sendMessage = useCallback(async (chatId: string, text: string) => {
    const userMsg: Message = {
      id: makeMsgId(),
      chatId,
      role: "user",
      content: text,
      timestamp: Date.now(),
    };
    const loadingMsg: Message = {
      id: makeMsgId(),
      chatId,
      role: "assistant",
      content: "",
      timestamp: Date.now(),
      isLoading: true,
    };

    setMessages((prev) => ({
      ...prev,
      [chatId]: [...(prev[chatId] ?? []), userMsg, loadingMsg],
    }));
    setIsLoadingAI(true);

    // Update chat meta
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? { ...c, lastMessage: text, timestamp: Date.now(), messageCount: c.messageCount + 1 }
          : c
      )
    );

    const responseText = await fakeAIResponse(text, fplId);
    setIsLoadingAI(false);

    const assistantMsg: Message = {
      id: makeMsgId(),
      chatId,
      role: "assistant",
      content: responseText,
      timestamp: Date.now(),
    };

    setMessages((prev) => ({
      ...prev,
      [chatId]: [
        ...(prev[chatId] ?? []).filter((m) => !m.isLoading),
        assistantMsg,
      ],
    }));

    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? { ...c, lastMessage: responseText.slice(0, 60) + "…", timestamp: Date.now() }
          : c
      )
    );
  }, [fplId]);

  const startConversation = useCallback((initialText?: string, existingChatId?: string) => {
    if (existingChatId) {
      setActiveChatId(existingChatId);
      setView("conversation");
      return;
    }
    const newId = makeId("chat");
    const title = initialText
      ? initialText.slice(0, 32) + (initialText.length > 32 ? "…" : "")
      : "New Chat";
    const newChat: Chat = {
      id: newId,
      title,
      lastMessage: initialText ?? "",
      timestamp: Date.now(),
      messageCount: 0,
    };
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newId);
    setView("conversation");

    if (initialText) {
      void sendMessage(newId, initialText);
    }
  }, [sendMessage]);

  // Keyboard: Escape closes
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) handleClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, handleClose]);

  const handleSend = useCallback(() => {
    if (!input.trim() || !activeChatId || isLoadingAI) return;
    const text = input.trim();
    setInput("");
    void sendMessage(activeChatId, text);
  }, [input, activeChatId, isLoadingAI, sendMessage]);

  const handleRegenerate = useCallback((msgId: string) => {
    if (!activeChatId) return;
    // Find the user message just before the assistant message
    const msgs = messages[activeChatId] ?? [];
    const idx = msgs.findIndex((m) => m.id === msgId);
    const prev = idx > 0 ? msgs[idx - 1] : null;
    if (!prev || prev.role !== "user") return;
    // Remove from that assistant message onwards, re-send
    setMessages((p) => ({
      ...p,
      [activeChatId]: msgs.slice(0, idx),
    }));
    void sendMessage(activeChatId, prev.content);
  }, [activeChatId, messages, sendMessage]);

  const handleEditMessage = useCallback((msgId: string, content: string) => {
    if (!activeChatId) return;
    const msgs = messages[activeChatId] ?? [];
    const idx = msgs.findIndex((m) => m.id === msgId);
    if (idx === -1) return;
    // Trim everything from that message onwards, put content in input
    setMessages((p) => ({
      ...p,
      [activeChatId]: msgs.slice(0, idx),
    }));
    setInput(content);
  }, [activeChatId, messages]);

  const handleDuplicateChat = useCallback((id: string) => {
    const src = chats.find((c) => c.id === id);
    if (!src) return;
    const newId = makeId("chat");
    setChats((prev) => [{ ...src, id: newId, title: `${src.title} (copy)`, timestamp: Date.now() }, ...prev]);
    setMessages((p) => ({ ...p, [newId]: [...(p[id] ?? [])] }));
  }, [chats]);

  const handleDeleteChat = useCallback((id: string) => {
    setChats((prev) => prev.filter((c) => c.id !== id));
    setMessages((p) => { const n = { ...p }; delete n[id]; return n; });
    if (activeChatId === id) {
      setActiveChatId(null);
      setView("list");
    }
  }, [activeChatId]);

  const handleExportChat = useCallback((id: string) => {
    const msgs = messages[id] ?? [];
    const chat = chats.find((c) => c.id === id);
    const text = msgs
      .filter((m) => !m.isLoading)
      .map((m) => `${m.role === "user" ? "You" : "Assistant"}:\n${m.content}`)
      .join("\n\n---\n\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${chat?.title ?? "chat"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [messages, chats]);

  const activeMessages = activeChatId ? (messages[activeChatId] ?? []) : [];
  const activeChat = chats.find((c) => c.id === activeChatId);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          />

          {/* Sheet */}
          <motion.div
            key="sheet"
            initial="closed"
            animate={size}
            exit="closed"
            variants={SHEET_VARIANTS}
            className={`
              fixed bottom-0 left-0 right-0 z-50
              ${SIZE_HEIGHT[size]}
              flex flex-col
              rounded-t-2xl border-t border-border-theme
              bg-app-bg
              overflow-hidden
              shadow-2xl
            `}
          >
            {/* Drag handle */}
            <button
              onClick={toggleSize}
              aria-label={size === "full" ? "Minimize" : "Expand to full screen"}
              className="shrink-0 flex items-center justify-center pt-2.5 pb-1"
            >
              <div className="w-10 h-1 rounded-full bg-white/15 hover:bg-white/30 transition-colors" />
            </button>

            {/* Header */}
            <div className="shrink-0 flex items-center gap-2 px-4 pb-3 border-b border-white/8">
              {/* Left: back or spacer */}
              <div className="w-8">
                {view === "conversation" && (
                  <button
                    onClick={() => setView("list")}
                    aria-label="Back to chats"
                    className="p-1.5 rounded-lg hover:bg-white/5 text-white/50 hover:text-white transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Title */}
              <div className="flex-1 text-center">
                <span className="text-sm font-bold text-white">
                  {view === "conversation" && activeChat ? activeChat.title : "AI Assistant"}
                </span>
              </div>

              {/* Right controls */}
              <div className="flex items-center gap-1">
                <button
                  onClick={toggleSize}
                  aria-label={size === "full" ? "Minimize" : "Expand to full screen"}
                  className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors"
                >
                  {size === "full"
                    ? <Minimize2 className="w-3.5 h-3.5" />
                    : <Maximize2 className="w-3.5 h-3.5" />
                  }
                </button>
                <button
                  onClick={handleClose}
                  aria-label="Close assistant"
                  className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                {view === "list" ? (
                  <motion.div
                    key="list"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.15 }}
                    className="h-full"
                  >
                    <ChatList
                      chats={chats}
                      onSelectChat={(id) => startConversation(undefined, id)}
                      onNewChat={() => startConversation()}
                      onSampleQuestion={(text) => startConversation(text)}
                      onDuplicateChat={handleDuplicateChat}
                      onDeleteChat={handleDeleteChat}
                      onExportChat={handleExportChat}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="conversation"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.15 }}
                    className="h-full"
                  >
                    <ChatView
                      messages={activeMessages}
                      input={input}
                      onInputChange={setInput}
                      onSend={handleSend}
                      isLoading={isLoadingAI}
                      onRegenerate={handleRegenerate}
                      onEditMessage={handleEditMessage}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
