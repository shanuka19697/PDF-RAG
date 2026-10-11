"use client";

import { User, Bot, Volume2, VolumeX, Copy, Check, ThumbsUp, ThumbsDown, RotateCw, Clock, Sparkles } from "lucide-react";
import { Message, FeedbackType } from "@/types/chat";
import { ThemeConfig } from "@/types/theme";
import { TypewriterText } from "./TypewriterText";
import { SourcesDrawer } from "./SourcesDrawer";

interface ChatMessageProps {
  message: Message;
  index: number;
  themeConfig: ThemeConfig;
  isSpeaking: boolean;
  copiedId: string | null;
  onCopy: (text: string, id: string) => void;
  onToggleSpeech: (id: string, text: string) => void;
  onFeedback: (id: string, type: FeedbackType) => void;
  onRegenerate: (index: number) => void;
  onFinishTyping: (id: string) => void;
  isLoading: boolean;
  followTyping: () => void;
}

export function ChatMessage({
  message,
  index,
  themeConfig,
  isSpeaking,
  copiedId,
  onCopy,
  onToggleSpeech,
  onFeedback,
  onRegenerate,
  onFinishTyping,
  isLoading,
  followTyping,
}: ChatMessageProps) {
  const isUser = message.sender === "user";
  const isCopied = copiedId === message.id;

  return (
    <div
      className={`group flex animate-slide-up items-start gap-3 sm:gap-4 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar */}
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border text-sm shadow-md transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10 ${
          isUser
            ? `border-white/30 bg-gradient-to-tr ${themeConfig.gradient} text-white shadow-indigo-500/25`
            : "border-slate-200 bg-white text-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-emerald-400"
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Message Content Container */}
      <div
        className={`flex min-w-0 flex-col gap-1.5 ${
          isUser ? "max-w-[85%] md:max-w-[70%]" : "w-full max-w-[95%] lg:max-w-[92%]"
        }`}
      >
        <div
          className={`rounded-3xl px-5 py-4 text-sm leading-relaxed transition-all ${
            isUser
              ? `whitespace-pre-wrap rounded-tr-md bg-gradient-to-r ${themeConfig.gradient} text-white shadow-lg shadow-indigo-500/20`
              : "glass rounded-tl-md border-l-4 !border-l-indigo-500 shadow-md hover:shadow-lg"
          }`}
        >
          {isUser ? (
            message.text
          ) : (
            <>
              <TypewriterText
                text={message.text}
                isNew={message.isNew}
                onTyping={followTyping}
                onDone={() => onFinishTyping(message.id)}
              />
              {message.sources && message.sources.length > 0 && (
                <SourcesDrawer sources={message.sources} />
              )}
            </>
          )}
        </div>

        {/* Message Meta & Action Toolbar */}
        <div
          className={`flex items-center gap-2.5 px-2 text-[11px] font-medium ${
            isUser ? "flex-row-reverse" : "flex-row"
          }`}
        >
          {message.timestamp && (
            <span className="flex items-center gap-1 text-slate-400 dark:text-slate-500">
              <Clock className="h-2.5 w-2.5" />
              {message.timestamp}
            </span>
          )}

          {!isUser && message.latencyMs !== undefined && (
            <span className="hidden items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 sm:inline-flex dark:bg-slate-800/80 dark:text-slate-400">
              <Sparkles className="h-2.5 w-2.5 text-indigo-400" />
              {message.latencyMs}ms
            </span>
          )}

          {!isUser && (
            <div className="flex items-center gap-1 text-slate-400 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 dark:text-slate-500">
              {/* Text to Speech */}
              <button
                type="button"
                onClick={() => onToggleSpeech(message.id, message.text)}
                title={isSpeaking ? "Stop playback" : "Read answer aloud"}
                aria-label="Text to speech"
                className={`cursor-pointer rounded-lg p-1.5 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 ${
                  isSpeaking ? "!bg-emerald-500 !text-white animate-pulse" : ""
                }`}
              >
                {isSpeaking ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>

              {/* Copy */}
              <button
                type="button"
                onClick={() => onCopy(message.text, message.id)}
                title="Copy answer"
                aria-label="Copy to clipboard"
                className="cursor-pointer rounded-lg p-1.5 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                {isCopied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>

              {/* Like */}
              <button
                type="button"
                onClick={() => onFeedback(message.id, "liked")}
                title="Helpful citation"
                aria-label="Helpful"
                className={`cursor-pointer rounded-lg p-1.5 transition hover:bg-slate-200/70 dark:hover:bg-slate-800 ${
                  message.feedback === "liked"
                    ? "!text-emerald-500"
                    : "hover:text-slate-700 dark:hover:text-slate-200"
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
              </button>

              {/* Dislike */}
              <button
                type="button"
                onClick={() => onFeedback(message.id, "disliked")}
                title="Needs improvement"
                aria-label="Not helpful"
                className={`cursor-pointer rounded-lg p-1.5 transition hover:bg-slate-200/70 dark:hover:bg-slate-800 ${
                  message.feedback === "disliked"
                    ? "!text-rose-500"
                    : "hover:text-slate-700 dark:hover:text-slate-200"
                }`}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </button>

              {/* Regenerate */}
              <button
                type="button"
                onClick={() => onRegenerate(index)}
                disabled={isLoading}
                title="Regenerate grounded answer"
                aria-label="Regenerate answer"
                className="flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 transition hover:bg-slate-200/70 hover:text-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
              >
                <RotateCw className="h-3 w-3" />
                <span>Regenerate</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
