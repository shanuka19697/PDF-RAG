"use client";

import { Zap, Network, Database, Cpu, Server, X } from "lucide-react";
import { FEATURED_TOPICS } from "@/lib/constants";

interface HeroSuggestionsProps {
  onSelectPrompt: (prompt: string) => void;
  onDismiss: () => void;
  isLoading: boolean;
}

const TOPIC_ICONS = {
  networking: Network,
  database: Database,
  os: Cpu,
  architecture: Server,
};

export function HeroSuggestions({
  onSelectPrompt,
  onDismiss,
  isLoading,
}: HeroSuggestionsProps) {
  return (
    <section className="glass relative animate-slide-up overflow-hidden rounded-3xl p-6 shadow-xl sm:p-8 lg:p-10">
      {/* Background ambient blur */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />

      <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-500 dark:text-indigo-300">
            <Zap className="h-3.5 w-3.5" />
            CS Engineering Knowledge Base
          </span>
          <h2 className="max-w-2xl text-2xl font-black leading-tight tracking-tight sm:text-3xl lg:text-4xl">
            What CS concept do you want to{" "}
            <span className="gradient-text">master today?</span>
          </h2>
          <p className="max-w-xl text-sm text-slate-500 dark:text-slate-400">
            Answers are grounded in textbook passages retrieved from your Pinecone vector index,
            with verifiable citations and Tree-of-Thought reasoning.
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-white hover:text-slate-800 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Hide suggestion cards"
        >
          <X className="h-3 w-3" />
          <span>Hide</span>
        </button>
      </div>

      {/* Topics Grid */}
      <div className="relative mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURED_TOPICS.map((topic, idx) => {
          const Icon = TOPIC_ICONS[topic.category] || Server;
          return (
            <button
              key={topic.title}
              type="button"
              onClick={() => onSelectPrompt(topic.prompt)}
              disabled={isLoading}
              style={{ animationDelay: `${idx * 60}ms` }}
              className="group flex h-full animate-slide-up cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/70 p-4 text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-300 hover:bg-white hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-indigo-500/60 dark:hover:bg-slate-900"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr ${topic.gradient} text-white shadow-lg ${topic.glow} transition duration-300 group-hover:scale-110 group-hover:rotate-3`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {topic.badge}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 transition-colors group-hover:text-indigo-500 dark:text-slate-100 dark:group-hover:text-indigo-300">
                    {topic.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                    {topic.subtitle}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
