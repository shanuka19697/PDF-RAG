"use client";

import { useState } from "react";
import { Terminal, Check, Copy } from "lucide-react";

interface CodeBlockProps {
  code: string;
  lang: string;
}

export function CodeBlock({ code, lang }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard might be restricted
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-950 shadow-xl transition-all hover:border-slate-600/80">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-2 font-mono text-xs">
        <span className="flex items-center gap-2 font-bold uppercase tracking-wider text-indigo-400">
          <Terminal className="h-3.5 w-3.5" />
          {lang || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1 font-sans text-[11px] font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}
