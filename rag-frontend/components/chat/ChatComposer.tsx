"use client";

import { useRef, useEffect } from "react";
import { ArrowUp, Mic, Square, ShieldCheck, Sparkles, Network, Database, Cpu, Server } from "lucide-react";
import { ThemeConfig } from "@/types/theme";
import { FEATURED_TOPICS, API_URL } from "@/lib/constants";

interface ChatComposerProps {
  input: string;
  setInput: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onSendPrompt: (prompt: string) => void;
  isLoading: boolean;
  isListening: boolean;
  onToggleSpeech: () => void;
  threadId: string;
  themeConfig: ThemeConfig;
}

const TOPIC_ICONS = {
  networking: Network,
  database: Database,
  os: Cpu,
  architecture: Server,
};

export function ChatComposer({
  input,
  setInput,
  onSubmit,
  onSendPrompt,
  isLoading,
  isListening,
  onToggleSpeech,
  threadId,
  themeConfig,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-grow textarea height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      onSubmit(e);
    }
  };

  return (
    <footer className="relative z-20 w-full shrink-0 px-4 pb-5 pt-2 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-5xl space-y-2.5">
        {/* Horizontal Quick-Prompt Pills */}
        <div className="scrollbar-none flex w-full items-center gap-2 overflow-x-auto pb-0.5">
          {FEATURED_TOPICS.map((topic) => {
            const Icon = TOPIC_ICONS[topic.category] || Sparkles;
            return (
              <button
                key={topic.title}
                type="button"
                onClick={() => onSendPrompt(topic.prompt)}
                disabled={isLoading}
                className="glass flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-indigo-400/60 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-300 dark:hover:text-white"
              >
                <Icon className="h-3 w-3 text-indigo-400" />
                <span>{topic.title}</span>
              </button>
            );
          })}
        </div>

        {/* Input Form Box */}
        <form
          onSubmit={onSubmit}
          className="glass flex w-full items-end gap-2 rounded-3xl p-2 shadow-2xl transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/20"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            aria-label="Ask a computer science engineering question"
            placeholder={
              isListening
                ? "Listening... Speak now..."
                : "Ask any CS concept, e.g. How does TCP Flow Control prevent buffer overflow?"
            }
            className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder-slate-500"
          />

          {/* Voice Dictation Button */}
          <button
            type="button"
            onClick={onToggleSpeech}
            title={isListening ? "Stop voice listening" : "Voice input"}
            aria-label={isListening ? "Stop voice listening" : "Voice input"}
            className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl transition ${
              isListening
                ? "animate-pulse bg-rose-500 text-white shadow-md shadow-rose-500/30"
                : "text-slate-400 hover:bg-slate-200/60 hover:text-indigo-500 dark:hover:bg-slate-800"
            }`}
          >
            {isListening ? (
              <Square className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Send query"
            className={`flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r ${themeConfig.gradient} px-4 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition duration-200 hover:scale-105 hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:from-slate-300 disabled:via-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:shadow-none disabled:hover:scale-100 sm:px-5 dark:disabled:from-slate-800 dark:disabled:via-slate-800 dark:disabled:to-slate-800`}
          >
            <span className="hidden sm:inline">Send</span>
            <ArrowUp className="h-4 w-4" />
          </button>
        </form>

        {/* Bottom Sub-bar */}
        <div className="flex w-full items-center justify-between gap-3 px-2 text-[11px] text-slate-400 dark:text-slate-500">
          <div className="flex items-center gap-2 truncate">
            <span>Session:</span>
            <code className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {threadId}
            </code>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3 text-emerald-500" />
              <span>Grounded RAG Pipeline</span>
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="font-mono text-[10px] text-slate-400">{API_URL}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
