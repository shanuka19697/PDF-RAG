"use client";

import { Bot, Sparkles, Database, Network, Cpu } from "lucide-react";
import { ThemeConfig } from "@/types/theme";

interface ThinkingStateProps {
  loadingStep: number;
  themeConfig: ThemeConfig;
}

const STEPS = [
  { label: "Embedding query & analyzing semantic intent", icon: Sparkles },
  { label: "Querying Pinecone vector knowledge base", icon: Database },
  { label: "Re-ranking retrieved context & citations", icon: Network },
  { label: "Synthesizing grounded engineering response", icon: Cpu },
];

export function ThinkingState({ loadingStep, themeConfig }: ThinkingStateProps) {
  const currentStep = STEPS[Math.min(loadingStep, STEPS.length - 1)];
  const StepIcon = currentStep.icon;

  return (
    <div className="flex animate-slide-up items-start gap-3 sm:gap-4" aria-live="polite">
      {/* Bot Avatar with glowing aura */}
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-emerald-600 shadow-md sm:h-10 sm:w-10 dark:border-slate-800 dark:bg-slate-900 dark:text-emerald-400">
        <Bot className="relative z-10 h-5 w-5" />
        <span className="absolute inset-0 animate-ping rounded-2xl border border-indigo-500/40 opacity-30" />
      </div>

      <div className="glass w-full max-w-xl space-y-3.5 rounded-3xl rounded-tl-md border-l-4 !border-l-indigo-500 p-5 shadow-lg">
        {/* Step indicator header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-5 w-5 items-center justify-center">
              <span className="radar-spin absolute inset-0 rounded-full border-2 border-indigo-500/30 border-t-indigo-500" />
              <StepIcon className="h-3 w-3 text-indigo-500" />
            </div>
            <span
              key={loadingStep}
              className="animate-step-fade text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              {currentStep.label}…
            </span>
          </div>

          <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
            Step {loadingStep + 1} of 4
          </span>
        </div>

        {/* Dynamic Theme Progress Bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${themeConfig.gradient} transition-all duration-500 ease-out`}
            style={{ width: `${((loadingStep + 1) / 4) * 100}%` }}
          />
        </div>

        {/* Shimmer skeleton waves */}
        <div className="space-y-2 pt-1">
          <div className="skeleton-line h-3 w-11/12" />
          <div className="skeleton-line h-3 w-full" style={{ animationDelay: "0.2s" }} />
          <div className="skeleton-line h-3 w-4/6" style={{ animationDelay: "0.4s" }} />
        </div>
      </div>
    </div>
  );
}
