export interface StoredMessage {
  role: "user" | "assistant" | "tool";
  content: string;
}

export interface ModelMessage {
  role: "user" | "assistant";
  content: string;
}

/** Converts persisted chatMessages rows into the message array streamText expects.
 *  Tool-role rows are dropped here — there are no tools yet (that's a later plan),
 *  and even once there are, tool call/result framing is a different shape than
 *  this plain user/assistant list. */
export function buildModelMessages(history: StoredMessage[], newUserMessage: string): ModelMessage[] {
  const converted = history
    .filter((m): m is StoredMessage & { role: "user" | "assistant" } => m.role === "user" || m.role === "assistant")
    .map((m) => ({ role: m.role, content: m.content }));
  return [...converted, { role: "user" as const, content: newUserMessage }];
}
