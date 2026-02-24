export type SheetSize = "closed" | "half" | "full";
export type ChatViewState = "list" | "conversation";

export interface Chat {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: number;
  messageCount: number;
}

export interface ToolCall {
  name: string;
  args: Record<string, unknown>;
}

export interface Message {
  id: string;
  chatId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  toolCalls?: ToolCall[];
  isLoading?: boolean;
}

export interface SampleQuestion {
  id: string;
  text: string;
  category: "team" | "transfers" | "captain" | "chips";
}

export const SAMPLE_QUESTIONS: SampleQuestion[] = [
  { id: "1", text: "Analyze my team weaknesses", category: "team" },
  { id: "2", text: "Who should I captain this week?", category: "captain" },
  { id: "3", text: "Find differential midfielders under £8m", category: "transfers" },
  { id: "4", text: "Should I use my wildcard now?", category: "chips" },
];
