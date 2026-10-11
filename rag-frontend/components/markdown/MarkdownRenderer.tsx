"use client";

import ReactMarkdown, { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "./CodeBlock";

interface MarkdownRendererProps {
  content: string;
}

const customComponents: Components = {
  h1: ({ children }) => (
    <h1 className="mb-3 mt-6 border-l-4 border-indigo-500 bg-gradient-to-r from-indigo-100/70 to-transparent py-1 pl-3 text-lg font-extrabold text-indigo-950 first:mt-0 dark:from-indigo-950/70 dark:text-indigo-200">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 mt-5 border-l-4 border-sky-500 pl-3 text-base font-bold text-slate-900 first:mt-0 dark:text-sky-200">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2 mt-4 border-b border-slate-200 pb-1 text-sm font-bold text-indigo-900 first:mt-0 dark:border-slate-800 dark:text-indigo-300">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="mb-1 mt-3 text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
      {children}
    </h4>
  ),
  p: ({ children }) => (
    <p className="mb-3 leading-relaxed last:mb-0 text-slate-800 dark:text-slate-200">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="rounded-md bg-indigo-100/80 px-1.5 py-0.5 font-semibold text-indigo-950 dark:bg-indigo-500/15 dark:text-indigo-200">
      {children}
    </strong>
  ),
  em: ({ children }) => (
    <em className="italic text-slate-700 dark:text-slate-300">{children}</em>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-indigo-600 underline decoration-indigo-400/50 underline-offset-2 hover:text-indigo-500 dark:text-indigo-400"
    >
      {children}
    </a>
  ),
  ul: ({ children }) => (
    <ul className="my-3 list-disc space-y-1.5 pl-5 marker:text-indigo-400">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3 list-decimal space-y-2 pl-5 marker:font-semibold marker:text-indigo-400">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1 leading-relaxed">{children}</li>,
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const raw = String(children ?? "");
    const lang = /language-([\w-]+)/.exec(className || "")?.[1];
    const isBlock = Boolean(lang) || raw.includes("\n");

    if (!isBlock) {
      return (
        <code className="rounded-md border border-indigo-200/70 bg-indigo-50 px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-300">
          {children}
        </code>
      );
    }
    return <CodeBlock code={raw.replace(/\n$/, "")} lang={lang || "text"} />;
  },
  blockquote: ({ children }) => (
    <blockquote className="my-3 rounded-r-xl border-l-4 border-indigo-400/80 bg-indigo-50/50 py-1.5 pl-4 pr-3 italic text-slate-700 dark:border-indigo-500/60 dark:bg-indigo-950/30 dark:text-slate-300">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto rounded-2xl border border-slate-200 shadow-sm dark:border-slate-800">
      <table className="w-full text-left text-xs">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-slate-100 font-bold uppercase tracking-wider text-slate-700 dark:bg-slate-900/80 dark:text-slate-300">
      {children}
    </thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">{children}</tbody>
  ),
  tr: ({ children }) => (
    <tr className="transition hover:bg-slate-50 dark:hover:bg-slate-800/40">{children}</tr>
  ),
  th: ({ children }) => <th className="px-4 py-2.5 font-semibold">{children}</th>,
  td: ({ children }) => (
    <td className="px-4 py-2 text-slate-700 dark:text-slate-300">{children}</td>
  ),
  hr: () => <hr className="my-4 border-slate-200 dark:border-slate-800" />,
};

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={customComponents}>
      {content}
    </ReactMarkdown>
  );
}
