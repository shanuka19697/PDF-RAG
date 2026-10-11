"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, FileText, ExternalLink } from "lucide-react";
import { SourceItem } from "@/types/chat";

interface SourcesDrawerProps {
  sources: SourceItem[];
}

export function SourcesDrawer({ sources }: SourcesDrawerProps) {
  const [open, setOpen] = useState(false);

  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-4 border-t border-slate-200/70 pt-3 dark:border-slate-800">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="group flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700/60 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:bg-slate-800"
      >
        <span className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
            <BookOpen className="h-3.5 w-3.5" />
          </span>
          <span>Verified Sources &amp; Citations</span>
          <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-500">
            {sources.length}
          </span>
        </span>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-indigo-500" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-indigo-500" />
        )}
      </button>

      {open && (
        <div className="mt-3 space-y-2.5 animate-step-fade">
          {sources.map((src, i) => (
            <div
              key={src.id || i}
              className="space-y-2 rounded-2xl border border-slate-200 bg-white/80 p-3.5 text-xs transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-indigo-500/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                  <span className="truncate">{src.title}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {src.score !== undefined && (
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      {Math.round(src.score > 1 ? src.score : src.score * 100)}% match
                    </span>
                  )}
                  {src.sourceType && (
                    <span className="rounded-full border border-indigo-200/70 bg-indigo-50 px-2.5 py-0.5 text-[10px] font-medium text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300">
                      {src.sourceType}
                    </span>
                  )}
                </div>
              </div>

              {src.content && (
                <p className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 font-mono text-[11px] italic leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                  “{src.content}”
                </p>
              )}

              {src.url && (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-500 hover:underline"
                >
                  <span>Open reference resource</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
