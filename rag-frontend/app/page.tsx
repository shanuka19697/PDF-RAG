"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { config } from "@fortawesome/fontawesome-svg-core";
import {
  faArrowUp,
  faRobot,
  faUser,
  faNetworkWired,
  faDatabase,
  faWandSparkles,
  faTrashCan,
  faCopy,
  faCheck,
  faShieldHalved,
  faChevronDown,
  faChevronUp,
  faBookOpen,
  faExternalLink,
  faFileLines,
  faRotateLeft,
  faThumbsUp,
  faThumbsDown,
  faRotateRight,
  faMicrophone,
  faStop,
  faVolumeHigh,
  faVolumeXmark,
  faSun,
  faMoon,
  faDownload,
  faServer,
  faMicrochip,
  faTerminal,
  faBolt,
  faPalette,
} from "@fortawesome/free-solid-svg-icons";

// CSS is imported in globals.css, so stop FontAwesome injecting its own
config.autoAddCss = false;

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/query";
const STORAGE_MESSAGES = "cs_rag_chat_messages";
const STORAGE_THREAD = "cs_rag_thread_id";
const STORAGE_DARK = "cs_rag_dark_mode";
const STORAGE_THEME = "cs_rag_active_theme";

export type ThemeKey = "nebula" | "emerald" | "sunset" | "cyber";

export interface ThemeConfig {
  id: ThemeKey;
  name: string;
  tagline: string;
  badge: string;
  dotColor: string;
  gradient: string;
  blobColors: {
    b1: string;
    b2: string;
    b3: string;
  };
}

export const THEMES: ThemeConfig[] = [
  {
    id: "nebula",
    name: "Nebula Cosmic",
    tagline: "Indigo & Electric Cyan",
    badge: "Default",
    dotColor: "bg-indigo-500",
    gradient: "from-blue-600 via-indigo-600 to-cyan-500",
    blobColors: {
      b1: "bg-indigo-400/40 dark:bg-indigo-600/25",
      b2: "bg-emerald-300/40 dark:bg-emerald-500/15",
      b3: "bg-fuchsia-300/30 dark:bg-violet-600/20",
    },
  },
  {
    id: "emerald",
    name: "Cyber Emerald",
    tagline: "Matrix Mint & Teal Glow",
    badge: "Matrix",
    dotColor: "bg-emerald-500",
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
    blobColors: {
      b1: "bg-emerald-400/35 dark:bg-emerald-600/25",
      b2: "bg-teal-300/35 dark:bg-teal-500/20",
      b3: "bg-cyan-300/30 dark:bg-cyan-600/20",
    },
  },
  {
    id: "sunset",
    name: "Solar Sunset",
    tagline: "Warm Amber & Vivid Rose",
    badge: "Warm",
    dotColor: "bg-amber-500",
    gradient: "from-amber-500 via-orange-500 to-rose-500",
    blobColors: {
      b1: "bg-amber-400/35 dark:bg-amber-600/25",
      b2: "bg-rose-300/35 dark:bg-rose-500/20",
      b3: "bg-purple-300/30 dark:bg-purple-600/20",
    },
  },
  {
    id: "cyber",
    name: "Neon Synthwave",
    tagline: "Vivid Purple & Electric Blue",
    badge: "Cyber",
    dotColor: "bg-purple-500",
    gradient: "from-purple-600 via-pink-600 to-blue-500",
    blobColors: {
      b1: "bg-purple-400/35 dark:bg-purple-600/25",
      b2: "bg-pink-300/35 dark:bg-pink-500/20",
      b3: "bg-blue-300/30 dark:bg-blue-600/20",
    },
  },
];

interface SourceItem {
  id?: string;
  title: string;
  content?: string;
  score?: number;
  url?: string;
  sourceType?: string;
}

interface Message {
  id: string;
  sender: "user" | "agent";
  text: string;
  timestamp?: string;
  isNew?: boolean;
  sources?: SourceItem[];
  feedback?: "liked" | "disliked" | null;
}

const FEATURED_TOPICS = [
  {
    title: "Networking Protocols",
    subtitle: "TCP/UDP, 3-Way Handshake, OSI Model",
    prompt: "Explain the TCP 3-Way Handshake step-by-step with packet flags.",
    icon: faNetworkWired,
    gradient: "from-blue-500 to-cyan-400",
    glow: "shadow-blue-500/30",
    badge: "Networking",
  },
  {
    title: "Database Internals",
    subtitle: "ACID Guarantees, B-Tree & Hash Indexing",
    prompt: "What is B-Tree Indexing in Relational Databases and how does it speed up queries?",
    icon: faDatabase,
    gradient: "from-emerald-500 to-teal-400",
    glow: "shadow-emerald-500/30",
    badge: "Databases",
  },
  {
    title: "Operating Systems",
    subtitle: "Process Scheduling, Virtual Memory, Threads",
    prompt: "Compare Processes vs Threads in Linux OS with memory space differences.",
    icon: faMicrochip,
    gradient: "from-purple-500 to-indigo-400",
    glow: "shadow-purple-500/30",
    badge: "OS Core",
  },
  {
    title: "System Architecture",
    subtitle: "Load Balancing, Caching, CAP Theorem",
    prompt: "Explain the CAP Theorem and trade-offs between Consistency and Availability.",
    icon: faServer,
    gradient: "from-amber-400 to-orange-500",
    glow: "shadow-amber-500/30",
    badge: "System Design",
  },
];

const INITIAL_MESSAGES: Message[] = [
  {
    id: "welcome-1",
    sender: "agent",
    text: "👋 **Welcome to CS Study Copilot!**\n\nI'm your AI copilot for Computer Science. Ask me anything about **Computer Networking**, **Databases**, **Operating Systems**, or **Distributed Architecture**.",
    timestamp: "Just now",
    isNew: false,
    sources: [
      {
        id: "demo-src-1",
        title: "Kurose & Ross - Computer Networking (8th Ed), Ch. 3",
        content:
          "Transport layer protocols provide logical communication between application processes running on different hosts. TCP is connection-oriented and reliable, while UDP is connectionless and lightweight.",
        score: 0.96,
        sourceType: "Pinecone Vector DB",
      },
      {
        id: "demo-src-2",
        title: "Silberschatz - Database System Concepts (7th Ed), Ch. 14",
        content:
          "B-Tree index structures maintain balanced search trees where node access cost is minimized for secondary storage retrieval.",
        score: 0.92,
        sourceType: "Pinecone Vector DB",
      },
    ],
  },
];

const nowTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/* ----------------------------- Markdown ----------------------------- */

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard may be blocked */
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-950 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-4 py-2 font-mono text-xs">
        <span className="flex items-center gap-2 font-bold uppercase tracking-wider text-indigo-400">
          <FontAwesomeIcon icon={faTerminal} className="text-[10px]" />
          {lang}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1 font-sans text-[11px] font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
        >
          <FontAwesomeIcon icon={copied ? faCheck : faCopy} className="text-[10px]" />
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// Defined once at module level so it is not re-created on every render
const markdownComponents = {
  h1: ({ children }: any) => (
    <h1 className="mb-3 mt-5 border-l-4 border-indigo-500 bg-gradient-to-r from-indigo-100/70 to-transparent py-1 pl-3 text-lg font-extrabold text-indigo-950 first:mt-0 dark:from-indigo-950/70 dark:text-indigo-200">
      {children}
    </h1>
  ),
  h2: ({ children }: any) => (
    <h2 className="mb-2 mt-4 border-l-4 border-sky-500 pl-3 text-base font-bold text-slate-900 first:mt-0 dark:text-sky-200">
      {children}
    </h2>
  ),
  h3: ({ children }: any) => (
    <h3 className="mb-1.5 mt-3 border-b border-slate-200 pb-1 text-sm font-bold text-indigo-900 first:mt-0 dark:border-slate-800 dark:text-indigo-300">
      {children}
    </h3>
  ),
  h4: ({ children }: any) => (
    <h4 className="mb-1 mt-3 text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
      {children}
    </h4>
  ),
  p: ({ children }: any) => (
    <p className="mb-3 leading-relaxed last:mb-0">{children}</p>
  ),
  strong: ({ children }: any) => (
    <strong className="rounded-md bg-indigo-100/80 px-1.5 py-0.5 font-semibold text-indigo-950 dark:bg-indigo-500/15 dark:text-indigo-200">
      {children}
    </strong>
  ),
  em: ({ children }: any) => (
    <em className="italic text-slate-700 dark:text-slate-300">{children}</em>
  ),
  a: ({ children, href }: any) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-indigo-600 underline decoration-indigo-400/50 underline-offset-2 hover:text-indigo-500 dark:text-indigo-400"
    >
      {children}
    </a>
  ),
  ul: ({ children }: any) => (
    <ul className="my-3 list-disc space-y-1.5 pl-5 marker:text-indigo-400">{children}</ul>
  ),
  ol: ({ children }: any) => (
    <ol className="my-3 list-decimal space-y-2 pl-5 marker:font-semibold marker:text-indigo-400">
      {children}
    </ol>
  ),
  li: ({ children }: any) => <li className="pl-1 leading-relaxed">{children}</li>,
  pre: ({ children }: any) => <>{children}</>,
  code: ({ className, children }: any) => {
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
  blockquote: ({ children }: any) => (
    <blockquote className="my-3 border-l-4 border-indigo-400/80 bg-indigo-50/50 pl-4 py-1 italic text-slate-700 dark:border-indigo-500/60 dark:bg-indigo-950/30 dark:text-slate-300 rounded-r-xl">
      {children}
    </blockquote>
  ),
  table: ({ children }: any) => (
    <div className="my-4 overflow-x-auto rounded-2xl border border-slate-200 shadow-sm dark:border-slate-800">
      <table className="w-full text-left text-xs">{children}</table>
    </div>
  ),
  thead: ({ children }: any) => (
    <thead className="bg-slate-100 font-bold uppercase tracking-wider text-slate-700 dark:bg-slate-900/80 dark:text-slate-300">
      {children}
    </thead>
  ),
  tbody: ({ children }: any) => (
    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">{children}</tbody>
  ),
  tr: ({ children }: any) => (
    <tr className="transition hover:bg-slate-50 dark:hover:bg-slate-800/40">{children}</tr>
  ),
  th: ({ children }: any) => <th className="px-4 py-2.5 font-semibold">{children}</th>,
  td: ({ children }: any) => <td className="px-4 py-2 text-slate-700 dark:text-slate-300">{children}</td>,
  hr: () => <hr className="my-4 border-slate-200 dark:border-slate-800" />,
};

/* ----------------------------- Ultra-Smooth Typewriter ----------------------------- */

function TypewriterText({
  text,
  isNew = false,
  onTyping,
  onDone,
}: {
  text: string;
  isNew?: boolean;
  onTyping?: () => void;
  onDone?: () => void;
}) {
  const [displayed, setDisplayed] = useState(isNew ? "" : text);
  const [typing, setTyping] = useState(isNew);

  const onTypingRef = useRef(onTyping);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onTypingRef.current = onTyping;
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    if (!isNew) {
      setDisplayed(text);
      setTyping(false);
      return;
    }

    let currentIndex = 0;
    let lastTimestamp = performance.now();
    let pauseRemaining = 0;
    let animId: number;
    let isCancelled = false;

    // Responsive, natural pacing:
    // Short answers stream in ~1.2s, longer answers finish smoothly in ~3.2s
    const totalLength = text.length;
    const targetDurationMs = Math.min(3200, Math.max(1200, totalLength * 10));
    const charsPerMs = totalLength / targetDurationMs;

    const step = (now: number) => {
      if (isCancelled) return;
      const delta = now - lastTimestamp;
      lastTimestamp = now;

      if (pauseRemaining > 0) {
        pauseRemaining -= delta;
        animId = requestAnimationFrame(step);
        return;
      }

      // Smooth step advancement
      const advance = Math.max(1, Math.round(charsPerMs * delta));
      currentIndex = Math.min(totalLength, currentIndex + advance);

      // Natural micro-pauses at punctuation for human-like cadence
      const lastChar = text[currentIndex - 1];
      if (lastChar === "." || lastChar === "!" || lastChar === "?") {
        pauseRemaining = 50;
      } else if (lastChar === "\n") {
        pauseRemaining = 35;
      } else if (lastChar === ",") {
        pauseRemaining = 20;
      }

      setDisplayed(text.slice(0, currentIndex));
      onTypingRef.current?.();

      if (currentIndex >= totalLength) {
        setTyping(false);
        onDoneRef.current?.();
      } else {
        animId = requestAnimationFrame(step);
      }
    };

    animId = requestAnimationFrame(step);

    return () => {
      isCancelled = true;
      cancelAnimationFrame(animId);
    };
  }, [text, isNew]);

  // Click to reveal entire text immediately if desired
  const handleRevealAll = () => {
    setDisplayed(text);
    setTyping(false);
    onDoneRef.current?.();
  };

  return (
    <div
      className="relative select-text"
      title={typing ? "Click to reveal complete answer instantly" : undefined}
      onClick={typing ? handleRevealAll : undefined}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {displayed}
      </ReactMarkdown>
      {typing && (
        <span className="typing-beam" title="Streaming response…" />
      )}
    </div>
  );
}

/* ----------------------------- Smooth Multi-Step Thinking Loader ----------------------------- */

function ThinkingState({
  loadingStep,
  themeConfig,
}: {
  loadingStep: number;
  themeConfig: ThemeConfig;
}) {
  const steps = [
    { label: "Embedding query & analyzing semantic intent", icon: faWandSparkles },
    { label: "Querying Pinecone vector knowledge base", icon: faDatabase },
    { label: "Re-ranking retrieved context & citations", icon: faNetworkWired },
    { label: "Synthesizing grounded engineering response", icon: faMicrochip },
  ];

  const currentStep = steps[Math.min(loadingStep, steps.length - 1)];

  return (
    <div className="flex animate-slide-up items-start gap-3 sm:gap-4" aria-live="polite">
      {/* Bot Avatar with pulsing orbital aura */}
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-emerald-600 shadow-md sm:h-10 sm:w-10 dark:border-slate-800 dark:bg-slate-900 dark:text-emerald-400">
        <FontAwesomeIcon icon={faRobot} className="relative z-10" />
        <span className="absolute inset-0 animate-ping rounded-2xl border border-indigo-500/40 opacity-30" />
      </div>

      <div className="glass w-full max-w-xl space-y-3.5 rounded-3xl rounded-tl-md border-l-4 !border-l-indigo-500 p-5 shadow-lg">
        {/* Step indicator header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-5 w-5 items-center justify-center">
              <span className="radar-spin absolute inset-0 rounded-full border-2 border-indigo-500/30 border-t-indigo-500" />
              <FontAwesomeIcon icon={currentStep.icon} className="text-[9px] text-indigo-500" />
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

/* ----------------------------- Sources Drawer ----------------------------- */

function SourcesDrawer({ sources }: { sources: SourceItem[] }) {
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
            <FontAwesomeIcon icon={faBookOpen} className="text-[11px]" />
          </span>
          Sources &amp; citations
          <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-500">
            {sources.length}
          </span>
        </span>
        <FontAwesomeIcon
          icon={open ? faChevronUp : faChevronDown}
          className="text-[10px] text-slate-400 transition group-hover:text-indigo-500"
        />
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
                  <FontAwesomeIcon icon={faFileLines} className="shrink-0 text-indigo-500" />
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
                  Open document reference
                  <FontAwesomeIcon icon={faExternalLink} className="text-[10px]" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function extractSources(data: any): SourceItem[] {
  const raw =
    data?.sources ||
    data?.context ||
    data?.documents ||
    data?.retrieved_docs ||
    data?.source_documents ||
    [];

  if (!Array.isArray(raw)) return [];

  return raw.map((item: any, i: number) => {
    if (typeof item === "string") {
      return {
        id: `src-${Date.now()}-${i}`,
        title: `Retrieved Chunk #${i + 1}`,
        content: item,
        sourceType: "Pinecone DB",
      };
    }
    return {
      id: item.id || `src-${Date.now()}-${i}`,
      title:
        item.title ||
        item.metadata?.title ||
        item.source ||
        item.filename ||
        `Retrieved Chunk #${i + 1}`,
      content: item.content || item.page_content || item.text || item.snippet || "",
      score: item.score ?? item.similarity ?? item.relevance ?? undefined,
      url: item.url || item.metadata?.url || undefined,
      sourceType: item.source_type || item.type || item.metadata?.source_type || "Pinecone DB",
    };
  });
}

/* ------------------------------- Main Chat Page ------------------------------- */

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [threadId, setThreadId] = useState("session_user_1");
  const [darkMode, setDarkMode] = useState(true);
  const [theme, setTheme] = useState<ThemeKey>("nebula");
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [circleRipple, setCircleRipple] = useState<{
    active: boolean;
    x: number;
    y: number;
    radius: number;
    isDark: boolean;
  }>({
    active: false,
    x: 0,
    y: 0,
    radius: 0,
    isDark: false,
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const stickToBottomRef = useRef(true);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  const activeTheme = THEMES.find((t) => t.id === theme) || THEMES[0];

  /* ---- Hydrate from localStorage ---- */
  useEffect(() => {
    setIsMounted(true);
    try {
      const saved = localStorage.getItem(STORAGE_MESSAGES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed.map((m: Message) => ({ ...m, isNew: false })));
        }
      }
      const savedThread = localStorage.getItem(STORAGE_THREAD);
      if (savedThread) {
        setThreadId(savedThread);
      } else {
        const t = `session_${Date.now().toString(36)}`;
        setThreadId(t);
        localStorage.setItem(STORAGE_THREAD, t);
      }
      const savedDark = localStorage.getItem(STORAGE_DARK);
      if (savedDark !== null) setDarkMode(JSON.parse(savedDark));

      const savedTheme = localStorage.getItem(STORAGE_THEME) as ThemeKey;
      if (savedTheme && THEMES.some((t) => t.id === savedTheme)) {
        setTheme(savedTheme);
      }
    } catch (err) {
      console.error("Failed loading chat state:", err);
    }
  }, []);

  /* ---- Persist state ---- */
  useEffect(() => {
    if (!isMounted) return;
    try {
      localStorage.setItem(
        STORAGE_MESSAGES,
        JSON.stringify(messages.map((m) => ({ ...m, isNew: false })))
      );
      localStorage.setItem(STORAGE_DARK, JSON.stringify(darkMode));
      localStorage.setItem(STORAGE_THEME, theme);
    } catch (err) {
      console.error("Failed saving chat state:", err);
    }
  }, [messages, darkMode, theme, isMounted]);

  /* ---- Theme & Dark mode sync to <html> ---- */
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    document.documentElement.setAttribute("data-theme", theme);
  }, [darkMode, theme]);

  /* ---- Outside click handler for theme menu ---- */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setShowThemeMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ---- Hide hero once active conversation starts ---- */
  useEffect(() => {
    if (messages.length > 2) setShowSuggestions(false);
  }, [messages.length]);

  /* ---- Scrolling logic ---- */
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

  /* ---- Multi-step progress ticker ---- */
  useEffect(() => {
    if (!isLoading) {
      setLoadingStep(0);
      return;
    }
    const id = setInterval(() => {
      setLoadingStep((s) => Math.min(s + 1, 3));
    }, 1300);
    return () => clearInterval(id);
  }, [isLoading]);

  /* ---- Auto-grow textarea ---- */
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  /* ---- Cleanup speech on unmount ---- */
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop?.();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  /* ---- Voice input ---- */
  const toggleSpeechRecognition = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  /* ---- Text-to-speech ---- */
  const toggleSpeechSynthesis = (msgId: string, text: string) => {
    if (!("speechSynthesis" in window)) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }
    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const clean = text
      .replace(/```[\s\S]*?```/g, " code block omitted. ")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[#*`_~>|]/g, "");
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  /* ---- Backend query call ---- */
  const askBackend = async (question: string) => {
    setIsLoading(true);
    stickToBottomRef.current = true;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60_000);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ question, thread_id: threadId }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server status ${response.status}: ${errorText || response.statusText}`);
      }

      const data = await response.json();
      const rawAnswer =
        data?.answer ?? data?.response ?? data?.output ?? data?.result ?? data;
      const answerText =
        typeof rawAnswer === "string" ? rawAnswer : JSON.stringify(rawAnswer, null, 2);

      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-a`,
          sender: "agent",
          text: answerText,
          timestamp: nowTime(),
          isNew: true,
          sources: extractSources(data),
        },
      ]);
    } catch (error: any) {
      const message =
        error?.name === "AbortError"
          ? "The request timed out after 60 seconds."
          : error?.message || "Network error";
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-e`,
          sender: "agent",
          text: `⚠️ **Couldn't reach the backend.**\n\n${message}\n\nMake sure the server is running at \`${API_URL}\`.`,
          timestamp: nowTime(),
          isNew: true,
        },
      ]);
    } finally {
      clearTimeout(timeout);
      setIsLoading(false);
    }
  };

  const sendMessage = (text: string) => {
    const question = text.trim();
    if (!question || isLoading) return;
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, sender: "user", text: question, timestamp: nowTime() },
    ]);
    setInput("");
    void askBackend(question);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  /* ---- Message actions ---- */
  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      /* clipboard may be blocked */
    }
  };

  const handleFeedback = (msgId: string, type: "liked" | "disliked") => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, feedback: m.feedback === type ? null : type } : m))
    );
  };

  const handleRegenerate = (msgIndex: number) => {
    if (isLoading) return;
    let question: string | null = null;
    for (let i = msgIndex - 1; i >= 0; i--) {
      if (messages[i].sender === "user") {
        question = messages[i].text;
        break;
      }
    }
    if (!question) return;
    const targetId = messages[msgIndex].id;
    setMessages((prev) => prev.filter((m) => m.id !== targetId));
    void askBackend(question);
  };

  const clearChat = () => {
    window.speechSynthesis?.cancel();
    setSpeakingMsgId(null);
    setMessages([
      {
        id: Date.now().toString(),
        sender: "agent",
        text: "Conversation cleared! What CS concept or architecture would you like to master next?",
        timestamp: nowTime(),
        isNew: true,
      },
    ]);
    setShowSuggestions(true);
  };

  /* ---- Smooth Circle Filling Theme Toggle ---- */
  const toggleThemeWithCircle = (event: React.MouseEvent<HTMLElement>) => {
    if (typeof window === "undefined") return;

    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const x = Math.round(rect.left + rect.width / 2);
    const y = Math.round(rect.top + rect.height / 2);

    const maxRadius = Math.ceil(
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      )
    );

    const nextDark = !darkMode;
    const anyDoc = document as any;

    // Use native View Transitions API with circular clipPath if supported
    if (anyDoc && typeof anyDoc.startViewTransition === "function") {
      const transition = anyDoc.startViewTransition(() => {
        document.documentElement.classList.toggle("dark", nextDark);
        setDarkMode(nextDark);
      });

      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 650,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      });
    } else {
      // Fallback expanding circular ripple overlay for older browsers
      setCircleRipple({
        active: true,
        x,
        y,
        radius: maxRadius,
        isDark: nextDark,
      });
      document.documentElement.classList.toggle("dark", nextDark);
      setDarkMode(nextDark);
      setTimeout(() => {
        setCircleRipple((prev) => ({ ...prev, active: false }));
      }, 720);
    }
  };

  const startNewSession = () => {
    const t = `session_${Date.now().toString(36)}`;
    setThreadId(t);
    try {
      localStorage.setItem(STORAGE_THREAD, t);
    } catch {
      /* ignore */
    }
    clearChat();
  };

  const exportChat = () => {
    const content = messages
      .map(
        (m) =>
          `### ${m.sender === "user" ? "👤 You" : "🤖 CS Copilot"} (${m.timestamp || ""})\n\n${m.text}\n`
      )
      .join("\n---\n\n");
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cs_rag_notes_${threadId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const iconBtn =
    "flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white/70 text-slate-600 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-indigo-500/60 dark:hover:text-indigo-300";

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      {/* Fallback circle filling ripple for non-ViewTransition environments */}
      {circleRipple.active && (
        <div
          className="circle-fill-ripple"
          style={{
            left: `${circleRipple.x}px`,
            top: `${circleRipple.y}px`,
            width: `${circleRipple.radius * 2}px`,
            height: `${circleRipple.radius * 2}px`,
            backgroundColor: circleRipple.isDark ? "#020617" : "#f8fafc",
          }}
        />
      )}

      {/* Ambient background with theme-driven aurora colors */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className={`aurora-blob aurora-blob-1 -left-[10%] -top-[18%] h-[55%] w-[55%] ${activeTheme.blobColors.b1}`} />
        <div
          className={`aurora-blob aurora-blob-2 -bottom-[18%] -right-[10%] h-[50%] w-[50%] ${activeTheme.blobColors.b2}`}
          style={{ animationDelay: "-3s" }}
        />
        <div
          className={`aurora-blob aurora-blob-3 right-[8%] top-[28%] h-[32%] w-[32%] ${activeTheme.blobColors.b3}`}
          style={{ animationDelay: "-6s" }}
        />
        <div className="bg-grid absolute inset-0" />
      </div>

      {/* HEADER */}
      <header className="glass sticky top-0 z-50 w-full shrink-0 border-x-0 border-t-0 px-4 py-3 sm:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr ${activeTheme.gradient} text-white shadow-lg shadow-indigo-500/30 transition-all duration-300`}>
              <FontAwesomeIcon icon={faRobot} className="text-lg" />
              <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-950" />
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="gradient-text truncate text-base font-black tracking-tight sm:text-lg">
                  CS Study Copilot
                </h1>
                <span className="hidden items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 sm:inline-flex dark:border-indigo-800/80 dark:bg-indigo-950/70 dark:text-indigo-300">
                  <FontAwesomeIcon icon={faWandSparkles} className="text-[10px]" />
                  RAG v1.0
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  Pinecone Vector DB
                </span>
                <span className="hidden text-slate-300 sm:inline dark:text-slate-700">•</span>
                <span className="hidden items-center gap-1 text-[11px] sm:inline-flex">
                  <FontAwesomeIcon icon={faServer} className="text-[10px] text-indigo-400" />
                  LangGraph Orchestrator
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Theme Picker Dropdown */}
            <div className="relative" ref={themeMenuRef}>
              <button
                onClick={() => setShowThemeMenu((prev) => !prev)}
                type="button"
                title="Change color theme palette"
                aria-label="Change color theme"
                className={`${iconBtn} lg:w-auto lg:gap-2 lg:px-3 lg:text-xs lg:font-semibold`}
              >
                <FontAwesomeIcon icon={faPalette} className="text-sm text-indigo-400" />
                <span className="hidden lg:inline">{activeTheme.name.split(" ")[0]}</span>
                <span className={`h-2.5 w-2.5 rounded-full ${activeTheme.dotColor} shadow-sm`} />
              </button>

              {showThemeMenu && (
                <div className="glass-dropdown animate-step-fade absolute right-0 top-12 z-50 w-64 rounded-2xl p-2.5 shadow-2xl">
                  <div className="flex items-center justify-between px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    <span>Theme Palette</span>
                    <span className="rounded bg-indigo-500/15 px-1.5 py-0.2 font-mono text-[9px] text-indigo-500">
                      {THEMES.length} Themes
                    </span>
                  </div>
                  <div className="mt-1 space-y-1">
                    {THEMES.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          setTheme(t.id);
                          setShowThemeMenu(false);
                        }}
                        type="button"
                        className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-xs transition ${
                          theme === t.id
                            ? "bg-slate-200/90 font-semibold text-slate-900 dark:bg-slate-800 dark:text-white"
                            : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`h-3.5 w-3.5 rounded-full ${t.dotColor} ring-2 ring-white/50 shadow-sm`} />
                          <div className="text-left">
                            <div className="font-semibold">{t.name}</div>
                            <div className="text-[10px] text-slate-400 dark:text-slate-500">{t.tagline}</div>
                          </div>
                        </div>
                        {theme === t.id && (
                          <FontAwesomeIcon icon={faCheck} className="text-xs text-indigo-500" />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="mt-2 border-t border-slate-200/80 pt-2 dark:border-slate-800/80">
                    <button
                      onClick={(e) => {
                        toggleThemeWithCircle(e);
                        setShowThemeMenu(false);
                      }}
                      type="button"
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <span className="flex items-center gap-2">
                        <FontAwesomeIcon
                          icon={darkMode ? faSun : faMoon}
                          className={darkMode ? "text-amber-400" : "text-indigo-500"}
                        />
                        <span>{darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}</span>
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {darkMode ? "Dark" : "Light"}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={exportChat}
              type="button"
              title="Export conversation to Markdown"
              aria-label="Export notes"
              className={`${iconBtn} lg:w-auto lg:gap-2 lg:px-3.5 lg:text-xs lg:font-semibold`}
            >
              <FontAwesomeIcon icon={faDownload} className="text-sm text-indigo-400" />
              <span className="hidden lg:inline">Export</span>
            </button>
            <button
              onClick={toggleThemeWithCircle}
              type="button"
              title={darkMode ? "Switch to light theme" : "Switch to dark theme"}
              aria-label="Toggle theme"
              className={`${iconBtn} group relative overflow-hidden`}
            >
              <div className="relative flex items-center justify-center">
                <FontAwesomeIcon
                  icon={darkMode ? faSun : faMoon}
                  className={`text-sm transition-transform duration-500 ease-out ${
                    darkMode
                      ? "text-amber-400 rotate-0 scale-100 group-hover:rotate-45"
                      : "text-indigo-500 -rotate-12 scale-100 group-hover:rotate-12"
                  }`}
                />
              </div>
            </button>
            <button
              onClick={startNewSession}
              type="button"
              title="Start a new chat thread"
              aria-label="New session"
              className={`${iconBtn} sm:w-auto sm:gap-2 sm:px-3.5 sm:text-xs sm:font-semibold`}
            >
              <FontAwesomeIcon icon={faRotateLeft} className="text-sm text-indigo-400" />
              <span className="hidden sm:inline">New</span>
            </button>
            <button
              onClick={clearChat}
              type="button"
              title="Clear messages"
              aria-label="Clear messages"
              className={`${iconBtn} hover:!border-rose-300 hover:!text-rose-500 dark:hover:!border-rose-900 dark:hover:!text-rose-400`}
            >
              <FontAwesomeIcon icon={faTrashCan} className="text-sm" />
            </button>
          </div>
        </div>
      </header>

      {/* MESSAGES */}
      <main
        ref={scrollRef}
        onScroll={handleScroll}
        className="relative z-10 min-h-0 w-full flex-1 overflow-y-auto scroll-smooth px-4 pb-8 pt-6 sm:px-8 lg:px-12"
      >
        <div className="mx-auto w-full max-w-5xl space-y-6">
          {/* HERO */}
          {showSuggestions && (
            <section className="glass relative animate-slide-up overflow-hidden rounded-3xl p-6 shadow-xl sm:p-8 lg:p-10">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
              <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-500 dark:text-indigo-300">
                    <FontAwesomeIcon icon={faBolt} className="text-[10px]" />
                    CS Engineering Knowledge Base
                  </span>
                  <h2 className="max-w-2xl text-2xl font-black leading-tight tracking-tight sm:text-3xl lg:text-4xl">
                    What CS concept do you want to{" "}
                    <span className="gradient-text">master today?</span>
                  </h2>
                  <p className="max-w-xl text-sm text-slate-500 dark:text-slate-400">
                    Answers are grounded in textbook passages retrieved from your vector index, with
                    citations you can inspect.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSuggestions(false)}
                  className="shrink-0 cursor-pointer self-start rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-white hover:text-slate-800 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  Hide
                </button>
              </div>

              <div className="relative mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {FEATURED_TOPICS.map((topic, idx) => (
                  <button
                    key={topic.title}
                    type="button"
                    onClick={() => sendMessage(topic.prompt)}
                    disabled={isLoading}
                    style={{ animationDelay: `${idx * 70}ms` }}
                    className="group flex h-full animate-slide-up cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/70 p-4 text-left transition duration-300 hover:-translate-y-1.5 hover:border-indigo-300 hover:bg-white hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-indigo-500/60 dark:hover:bg-slate-900"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr ${topic.gradient} text-white shadow-lg ${topic.glow} transition group-hover:scale-110 group-hover:rotate-3`}
                        >
                          <FontAwesomeIcon icon={topic.icon} />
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
                ))}
              </div>
            </section>
          )}

          {/* MESSAGE STREAM */}
          {messages.map((msg, index) => {
            const isUser = msg.sender === "user";
            return (
              <div
                key={msg.id}
                className={`group flex animate-slide-up items-start gap-3 sm:gap-4 ${
                  isUser ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border text-sm shadow-md sm:h-10 sm:w-10 ${
                    isUser
                      ? `border-white/30 bg-gradient-to-tr ${activeTheme.gradient} text-white shadow-indigo-500/25`
                      : "border-slate-200 bg-white text-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-emerald-400"
                  }`}
                >
                  <FontAwesomeIcon icon={isUser ? faUser : faRobot} />
                </div>

                <div
                  className={`flex min-w-0 flex-col gap-1.5 ${
                    isUser ? "max-w-[85%] md:max-w-[70%]" : "w-full max-w-[95%] lg:max-w-[92%]"
                  }`}
                >
                  <div
                    className={`rounded-3xl px-5 py-4 text-sm leading-relaxed ${
                      isUser
                        ? `whitespace-pre-wrap rounded-tr-md bg-gradient-to-r ${activeTheme.gradient} text-white shadow-lg shadow-indigo-500/20`
                        : "glass rounded-tl-md border-l-4 !border-l-indigo-500 shadow-md"
                    }`}
                  >
                    {isUser ? (
                      msg.text
                    ) : (
                      <>
                        <TypewriterText
                          text={msg.text}
                          isNew={msg.isNew}
                          onTyping={followTyping}
                          onDone={() =>
                            setMessages((prev) =>
                              prev.map((m) => (m.id === msg.id ? { ...m, isNew: false } : m))
                            )
                          }
                        />
                        {msg.sources && msg.sources.length > 0 && (
                          <SourcesDrawer sources={msg.sources} />
                        )}
                      </>
                    )}
                  </div>

                  {/* Footer row */}
                  <div
                    className={`flex items-center gap-3 px-2 text-[11px] font-medium ${
                      isUser ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    {msg.timestamp && (
                      <span className="text-slate-400 dark:text-slate-500">{msg.timestamp}</span>
                    )}
                    {!isUser && (
                      <div className="flex items-center gap-1 text-slate-400 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 dark:text-slate-500">
                        <button
                          type="button"
                          onClick={() => toggleSpeechSynthesis(msg.id, msg.text)}
                          title={speakingMsgId === msg.id ? "Stop reading" : "Read aloud"}
                          className={`cursor-pointer rounded-lg p-1.5 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 ${
                            speakingMsgId === msg.id ? "!bg-emerald-500 !text-white" : ""
                          }`}
                        >
                          <FontAwesomeIcon
                            icon={speakingMsgId === msg.id ? faVolumeXmark : faVolumeHigh}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.text, msg.id)}
                          title="Copy answer"
                          className="cursor-pointer rounded-lg p-1.5 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                          <FontAwesomeIcon icon={copiedId === msg.id ? faCheck : faCopy} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFeedback(msg.id, "liked")}
                          title="Helpful"
                          className={`cursor-pointer rounded-lg p-1.5 transition hover:bg-slate-200/70 dark:hover:bg-slate-800 ${
                            msg.feedback === "liked"
                              ? "!text-emerald-500"
                              : "hover:text-slate-700 dark:hover:text-slate-200"
                          }`}
                        >
                          <FontAwesomeIcon icon={faThumbsUp} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFeedback(msg.id, "disliked")}
                          title="Not helpful"
                          className={`cursor-pointer rounded-lg p-1.5 transition hover:bg-slate-200/70 dark:hover:bg-slate-800 ${
                            msg.feedback === "disliked"
                              ? "!text-rose-500"
                              : "hover:text-slate-700 dark:hover:text-slate-200"
                          }`}
                        >
                          <FontAwesomeIcon icon={faThumbsDown} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRegenerate(index)}
                          disabled={isLoading}
                          title="Regenerate answer"
                          className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 transition hover:bg-slate-200/70 hover:text-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                        >
                          <FontAwesomeIcon icon={faRotateRight} className="text-[10px]" />
                          Regenerate
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* ULTRA-SMOOTH COMPONENT LOADING WITH MULTI-STEP RADAR & SHIMMER SKELETON */}
          {isLoading && (
            <ThinkingState loadingStep={loadingStep} themeConfig={activeTheme} />
          )}

          <div ref={endRef} />
        </div>
      </main>

      {/* Scroll-to-bottom */}
      {showScrollDown && (
        <button
          type="button"
          onClick={() => scrollToBottom()}
          aria-label="Scroll to latest message"
          className="glass absolute bottom-44 left-1/2 z-30 flex h-10 w-10 -translate-x-1/2 animate-fade-in cursor-pointer items-center justify-center rounded-full text-indigo-500 shadow-lg transition hover:-translate-y-0.5"
        >
          <FontAwesomeIcon icon={faChevronDown} />
        </button>
      )}

      {/* COMPOSER */}
      <footer className="relative z-20 w-full shrink-0 px-4 pb-5 pt-2 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-5xl space-y-2.5">
          <div className="scrollbar-none flex w-full items-center gap-2 overflow-x-auto pb-0.5">
            {FEATURED_TOPICS.map((q) => (
              <button
                key={q.title}
                type="button"
                onClick={() => sendMessage(q.prompt)}
                disabled={isLoading}
                className="glass flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-indigo-400/60 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-300 dark:hover:text-white"
              >
                <FontAwesomeIcon icon={q.icon} className="text-xs text-indigo-400" />
                {q.title}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="glass flex w-full items-end gap-2 rounded-3xl p-2 shadow-2xl transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/20"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              aria-label="Ask a computer science question"
              placeholder={
                isListening
                  ? "Listening…"
                  : "Ask any CS question, e.g. difference between TCP and UDP?"
              }
              className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder-slate-500"
            />

            <button
              type="button"
              onClick={toggleSpeechRecognition}
              title={isListening ? "Stop listening" : "Voice input"}
              aria-label={isListening ? "Stop listening" : "Voice input"}
              className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl transition ${
                isListening
                  ? "animate-pulse bg-rose-500 text-white shadow-md shadow-rose-500/30"
                  : "text-slate-400 hover:bg-slate-200/60 hover:text-indigo-500 dark:hover:bg-slate-800"
              }`}
            >
              <FontAwesomeIcon icon={isListening ? faStop : faMicrophone} className="text-sm" />
            </button>

            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className={`flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r ${activeTheme.gradient} px-4 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition duration-200 hover:scale-105 hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:from-slate-300 disabled:via-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:shadow-none disabled:hover:scale-100 sm:px-5 dark:disabled:from-slate-800 dark:disabled:via-slate-800 dark:disabled:to-slate-800`}
            >
              <span className="hidden sm:inline">Send</span>
              <FontAwesomeIcon icon={faArrowUp} className="text-xs" />
            </button>
          </form>

          <div className="flex w-full items-center justify-between gap-3 px-2 text-[11px] text-slate-400 dark:text-slate-500">
            <span className="truncate">
              Thread{" "}
              <code className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {threadId}
              </code>
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <FontAwesomeIcon icon={faShieldHalved} className="text-[10px] text-indigo-400" />
              <span className="font-mono text-[10px]">{API_URL}</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}