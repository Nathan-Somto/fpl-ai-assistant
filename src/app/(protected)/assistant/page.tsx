"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useAction, useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { AlertTriangle, Crown, Flame, Scale, Send, Shield, ShieldQuestion, TrendingUp, Wand2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { api } from "@/../convex/_generated/api";
import type { Id } from "@/../convex/_generated/dataModel";
import { FplAssistLogo } from "@/components/shared/FplAssistLogo";
import { Thread, ThreadContent, ThreadScrollToBottom } from "@/components/nexus-ui/thread";
import { Message, MessageContent, MessageMarkdown } from "@/components/nexus-ui/message";
import { PromptInput, PromptInputTextarea, PromptInputActions, PromptInputActionGroup } from "@/components/nexus-ui/prompt-input";
import { TextShimmer } from "@/components/nexus-ui/text-shimmer";
import {
  ModelSelector,
  ModelSelectorTrigger,
  ModelSelectorContent,
  ModelSelectorGroup,
  ModelSelectorLabel,
  ModelSelectorRadioGroup,
  ModelSelectorRadioItem,
} from "@/components/nexus-ui/model-selector";
import { ConversationList } from "@/components/assistant/ConversationList";

const EASE = [0.16, 1, 0.3, 1] as const;

const PERSONAS = [
  { value: "conservative", title: "Cautious", icon: Shield },
  { value: "balanced", title: "Balanced", icon: Scale },
  { value: "aggressive", title: "Bold", icon: Flame },
];

export default function AssistantPage() {
  const { user } = useUser();
  const [sessionId, setSessionId] = useState<Id<"chatSessions"> | undefined>(undefined);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useAction(api.chat.sendMessage);
  const renameSession = useMutation(api.chat.renameSession);
  const deleteSession = useMutation(api.chat.deleteSession);
  const updatePreferences = useMutation(api.users.updatePreferences);
  const sessions = useQuery(api.chat.listSessions, user ? { clerkId: user.id } : "skip");
  const messages = useQuery(api.chat.getSessionMessages, sessionId ? { sessionId } : "skip");
  const userDoc = useQuery(api.users.getUserByClerkId, user ? { clerkId: user.id } : "skip");
  const persona = userDoc?.riskProfile ?? "balanced";

  const handlePersonaChange = (value: string) => {
    if (!user) return;
    void updatePreferences({ clerkId: user.id, riskProfile: value });
  };

  const sendText = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || !user || sending) return;
    setInput("");
    setSending(true);
    setError(null);
    try {
      const result = await sendMessage({ clerkId: user.id, sessionId, message: trimmed });
      setSessionId(result.sessionId);
    } catch {
      setError("Couldn't reach the assistant. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleSend = () => sendText(input);

  const handleDelete = (id: Id<"chatSessions">) => {
    if (id === sessionId) setSessionId(undefined);
    void deleteSession({ sessionId: id });
  };

  const hasMessages = (messages?.length ?? 0) > 0;

  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center p-6 md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE }}
        className="assistant-ambient relative w-full max-w-450 h-[calc(100vh-3rem)] md:h-[calc(100vh-5rem)] rounded-3xl border border-border-theme bg-surface/60 backdrop-blur-xl shadow-2xl shadow-black/40 overflow-hidden flex"
      >
        {/* Conversation list rail */}
        <div className="relative z-10 hidden w-64 shrink-0 sm:block">
          <ConversationList
            sessions={sessions ?? []}
            activeSessionId={sessionId}
            onSelect={setSessionId}
            onNewChat={() => setSessionId(undefined)}
            onRename={(id, title) => renameSession({ sessionId: id, title })}
            onDelete={handleDelete}
          />
        </div>

        {/* Active conversation */}
        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <div className="flex items-center gap-2.5 px-6 h-14 shrink-0 border-b border-border-theme/60">
            <FplAssistLogo variant="icon" iconSize={18} />
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40">Assistant</p>
          </div>

          {!hasMessages ? (
            // Empty state: composer sits centered with the headline and suggestions,
            // not pinned to the bottom — matches the "ChatGPT-style" first-message feel.
            <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-10">
              <div className="flex flex-col items-center gap-3 text-center">
                <FplAssistLogo variant="icon" iconSize={28} className="opacity-60" />
                <p className="font-display text-base font-semibold text-white">What&apos;s on your mind this gameweek?</p>
                <p className="text-xs text-white/35 max-w-xs">Ask about your transfers, captaincy, or chip strategy.</p>
              </div>

              <Composer
                layoutId="assistant-composer"
                value={input}
                onChange={setInput}
                onSubmit={handleSend}
                sending={sending}
                persona={persona}
                onPersonaChange={handlePersonaChange}
                className="w-full max-w-lg"
              />

              <SuggestedPrompts onSelect={sendText} />
            </div>
          ) : (
            <>
              {/* Message stream */}
              <Thread className="flex-1 min-h-0">
                <ThreadContent>
                  {messages!.map((m) => (
                    <ChatMessage key={m._id} role={m.role} content={m.content} />
                  ))}
                </ThreadContent>
                <ThreadScrollToBottom className="border-border-theme bg-surface-raised text-white/60 hover:bg-white/10" />
              </Thread>

              {error && (
                <div className="mx-6 mb-3 flex items-center gap-2 rounded-lg border border-offside/30 bg-offside/10 px-3 py-2 text-xs text-offside">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  {error}
                </div>
              )}

              {/* Composer, pinned to the bottom once the conversation has started */}
              <div className="shrink-0 border-t border-border-theme/60 p-4">
                <Composer
                  layoutId="assistant-composer"
                  value={input}
                  onChange={setInput}
                  onSubmit={handleSend}
                  sending={sending}
                  persona={persona}
                  onPersonaChange={handlePersonaChange}
                />
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function Composer({
  layoutId,
  value,
  onChange,
  onSubmit,
  sending,
  persona,
  onPersonaChange,
  className = "",
}: {
  layoutId: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  sending: boolean;
  persona: string;
  onPersonaChange: (value: string) => void;
  className?: string;
}) {
  return (
    <motion.div layoutId={layoutId} transition={{ duration: 0.4, ease: EASE }} className={className}>
      <PromptInput
        onSubmit={onSubmit}
        className="rounded-2xl border-border-theme bg-surface-raised/60 focus-within:border-white/25 transition-colors"
      >
        <PromptInputTextarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Ask about your team…"
          className="min-h-10 text-white placeholder:text-white/30"
        />
        <PromptInputActions>
          <PromptInputActionGroup>
            <ModelSelector value={persona} onValueChange={onPersonaChange} items={PERSONAS}>
              <ModelSelectorTrigger
                variant="ghost"
                className="text-white/60 hover:text-white hover:bg-white/10 data-[state=open]:bg-white/10"
              />
              <ModelSelectorContent align="start" className="border-border-theme bg-surface-raised">
                <ModelSelectorGroup>
                  <ModelSelectorLabel>Persona</ModelSelectorLabel>
                  <ModelSelectorRadioGroup value={persona} onValueChange={onPersonaChange}>
                    {PERSONAS.map((p) => (
                      <ModelSelectorRadioItem key={p.value} value={p.value} icon={p.icon} title={p.title} />
                    ))}
                  </ModelSelectorRadioGroup>
                </ModelSelectorGroup>
              </ModelSelectorContent>
            </ModelSelector>
          </PromptInputActionGroup>
          <PromptInputActionGroup>
            <button
              type="button"
              onClick={onSubmit}
              disabled={!value.trim() || sending}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-primary text-white disabled:opacity-30 disabled:cursor-not-allowed transition-opacity"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </PromptInputActionGroup>
        </PromptInputActions>
      </PromptInput>
    </motion.div>
  );
}

interface SuggestedPrompt {
  icon: LucideIcon;
  text: string;
}

const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  { icon: Crown, text: "Who should I captain this gameweek?" },
  { icon: ShieldQuestion, text: "Is my bench weak right now?" },
  { icon: Wand2, text: "Should I use my Wildcard soon?" },
  { icon: TrendingUp, text: "Which differentials are worth the risk?" },
];

function SuggestedPrompts({ onSelect }: { onSelect: (text: string) => void }) {
  return (
    <div className="w-full max-w-lg space-y-1.5">
      {SUGGESTED_PROMPTS.map(({ icon: Icon, text }) => (
        <button
          key={text}
          type="button"
          onClick={() => onSelect(text)}
          className="card-hover flex w-full items-center gap-2.5 rounded-md border border-border-theme bg-surface-raised/60 px-3.5 py-2.5 text-left text-xs text-white/70 hover:text-white transition-colors"
        >
          <Icon className="w-3.5 h-3.5 shrink-0 text-white/40" />
          {text}
        </button>
      ))}
    </div>
  );
}

function ChatMessage({ role, content }: { role: string; content: string }) {
  const isUser = role === "user";
  const isPending = !isUser && content.length === 0;

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: EASE }}>
      <Message from={isUser ? "user" : "assistant"}>
        <MessageContent className={isUser ? "bg-accent-primary/90 text-white" : "text-white/90"}>
          {isPending ? (
            <span className="flex items-center gap-2">
              <span className="live-pulse h-1.5 w-1.5 rounded-full bg-accent-primary" />
              <TextShimmer className="text-sm text-white/50">Thinking…</TextShimmer>
            </span>
          ) : isUser ? (
            content
          ) : (
            <MessageMarkdown>{content}</MessageMarkdown>
          )}
        </MessageContent>
      </Message>
    </motion.div>
  );
}
