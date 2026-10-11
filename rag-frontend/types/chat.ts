export type MessageSender = "user" | "agent";

export interface SourceItem {
  id?: string;
  title: string;
  content?: string;
  score?: number;
  url?: string;
  sourceType?: string;
}

export type FeedbackType = "liked" | "disliked" | null;

export interface Message {
  id: string;
  sender: MessageSender;
  text: string;
  timestamp?: string;
  isNew?: boolean;
  sources?: SourceItem[];
  feedback?: FeedbackType;
  modelUsed?: string;
  latencyMs?: number;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  messages: Message[];
}

export interface QueryPayload {
  question: string;
  thread_id: string;
}

export interface FeaturedTopic {
  title: string;
  subtitle: string;
  prompt: string;
  category: "networking" | "database" | "os" | "architecture";
  badge: string;
  gradient: string;
  glow: string;
}
