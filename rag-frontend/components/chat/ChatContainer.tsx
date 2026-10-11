"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Message, FeedbackType } from "@/types/chat";
import { ThemeConfig } from "@/types/theme";
import { ChatMessage } from "./ChatMessage";
import { ThinkingState } from "./ThinkingState";
import { HeroSuggestions } from "./HeroSuggestions";

interface ChatContainerProps {
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  isLoading: boolean;
  loadingStep: number;
  themeConfig: ThemeConfig;
  speakingMsgId: string | null;
  onToggleSpeech: (id: string, text: string) => void;
  onFeedback: (id: string, type: FeedbackType) => void;
  onRegenerate: (index: number) => void;
  onSendPrompt: (prompt: string) => void;
}

export function ChatContainer({
  messages,
  setMessages,
  isLoading,
  loadingStep,
  themeConfig,
  speakingMsgId,
  onToggleSpeech,
  onFeedback,
  onRegenerate,
  onSendPrompt,
}: ChatContainerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);

  // Hide suggestions if user has sent more than 2 messages
  useEffect(() => {
    if (messages.length > 2) setShowSuggestions(false);
  }, [messages.length]);

  const scrollToBottom = useCallback((smooth = true) => {
    endRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "end" });
  }, []);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = distance < 120;
    setShowScrollDown(distance > 240);
  };

  const followTyping = useCallback(() => {
    if (stickToBottomRef.current) scrollToBottom(false);
  }, [scrollToBottom]);

  useEffect(() => {
    if (stickToBottomRef.current) scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // clipboard might be blocked
    }
  };

  const handleFinishTyping = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isNew: false } : m))
    );
  };

  return (
    <main
      ref={scrollRef}
      onScroll={handleScroll}
      className="relative z-10 min-h-0 w-full flex-1 overflow-y-auto scroll-smooth px-4 pb-8 pt-6 sm:px-8 lg:px-12"
    >
      <div className="mx-auto w-full max-w-5xl space-y-6">
        {/* Hero Topic Suggestions */}
        {showSuggestions && (
          <HeroSuggestions
            onSelectPrompt={onSendPrompt}
            onDismiss={() => setShowSuggestions(false)}
            isLoading={isLoading}
          />
        )}

        {/* Message Stream */}
        {messages.map((msg, index) => (
          <ChatMessage
            key={msg.id}
            message={msg}
            index={index}
            themeConfig={themeConfig}
            isSpeaking={speakingMsgId === msg.id}
            copiedId={copiedId}
            onCopy={handleCopy}
            onToggleSpeech={onToggleSpeech}
            onFeedback={onFeedback}
            onRegenerate={onRegenerate}
            onFinishTyping={handleFinishTyping}
            isLoading={isLoading}
            followTyping={followTyping}
          />
        ))}

        {/* Thinking multi-step state */}
        {isLoading && (
          <ThinkingState loadingStep={loadingStep} themeConfig={themeConfig} />
        )}

        <div ref={endRef} />
      </div>

      {/* Scroll to Bottom Button */}
      {showScrollDown && (
        <button
          type="button"
          onClick={() => scrollToBottom()}
          aria-label="Scroll to latest message"
          className="glass absolute bottom-6 left-1/2 z-30 flex h-10 w-10 -translate-x-1/2 animate-fade-in cursor-pointer items-center justify-center rounded-full text-indigo-500 shadow-lg transition hover:-translate-y-0.5"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      )}
    </main>
  );
}
