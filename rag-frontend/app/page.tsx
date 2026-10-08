"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { config } from "@fortawesome/fontawesome-svg-core";
import {
  faPaperPlane,
  faRobot,
  faUser,
  faSpinner,
  faNetworkWired,
  faDatabase,
  faWandSparkles,
  faTrashCan,
  faLightbulb,
  faCopy,
  faCheck,
  faShieldHalved,
  faChevronDown,
  faChevronUp,
} from "@fortawesome/free-solid-svg-icons";

// Prevent FontAwesome from adding auto CSS since imported in globals.css
config.autoAddCss = false;

interface Message {
  id: string;
  sender: "user" | "agent";
  text: string;
  timestamp?: string;
  isNew?: boolean;
}

const SUGGESTED_QUESTIONS = [
  { text: "What is the difference between TCP and UDP?", icon: faNetworkWired, color: "text-blue-600" },
  { text: "Explain ACID properties in Relational Databases", icon: faDatabase, color: "text-emerald-600" },
  { text: "How does the TCP 3-Way Handshake work?", icon: faNetworkWired, color: "text-indigo-600" },
  { text: "What is B-Tree Indexing and why is it useful?", icon: faDatabase, color: "text-teal-600" },
];

const markdownComponents = {
  h1: ({ children }: any) => (
    <h1 className="text-base font-extrabold text-blue-950 mt-4 mb-2.5 flex items-center gap-2 border-l-4 border-blue-600 pl-3 py-1 bg-gradient-to-r from-blue-50/90 via-indigo-50/40 to-transparent rounded-r-xl">
      {children}
    </h1>
  ),
  h2: ({ children }: any) => (
    <h2 className="text-sm font-bold text-indigo-950 mt-3.5 mb-2 flex items-center gap-2 border-l-3 border-indigo-500 pl-2.5 py-0.5 bg-indigo-50/40 rounded-r-lg">
      {children}
    </h2>
  ),
  h3: ({ children }: any) => (
    <h3 className="text-sm font-bold text-blue-900 mt-3 mb-1.5 flex items-center gap-2 border-b border-blue-100/80 pb-1">
      {children}
    </h3>
  ),
  h4: ({ children }: any) => (
    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mt-2.5 mb-1 text-blue-800">
      {children}
    </h4>
  ),
  p: ({ children }: any) => (
    <div className="leading-relaxed mb-2.5 last:mb-0 text-slate-800">
      {children}
    </div>
  ),
  strong: ({ children }: any) => (
    <strong className="font-semibold text-blue-950 bg-gradient-to-r from-blue-50 to-indigo-50/70 px-1.5 py-0.5 rounded-md border border-blue-200/60 shadow-2xs">
      {children}
    </strong>
  ),
  em: ({ children }: any) => (
    <em className="italic text-slate-700">{children}</em>
  ),
  ul: ({ children }: any) => (
    <ul className="list-disc list-inside space-y-1.5 my-2.5 pl-1 text-slate-800">
      {children}
    </ul>
  ),
  ol: ({ children }: any) => (
    <ol className="list-decimal list-inside space-y-2 my-2.5 pl-1 text-slate-800">
      {children}
    </ol>
  ),
  li: ({ children }: any) => (
    <li className="leading-relaxed">{children}</li>
  ),
  pre: ({ children }: any) => (
    <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs font-mono my-3 overflow-x-auto border border-slate-800 shadow-sm leading-relaxed">
      {children}
    </pre>
  ),
  code: ({ node, inline, className, children, ...props }: any) => {
    const isInline = inline || (typeof children === "string" && !children.includes("\n"));
    return isInline ? (
      <code className="font-mono text-[0.85em] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-md border border-blue-200/80 font-medium">
        {children}
      </code>
    ) : (
      <code className="font-mono text-xs">{children}</code>
    );
  },
  blockquote: ({ children }: any) => (
    <blockquote className="border-l-4 border-indigo-500 pl-3.5 py-1.5 my-2.5 text-slate-700 bg-indigo-50/40 rounded-r-xl italic text-xs">
      {children}
    </blockquote>
  ),
};

function TypewriterText({
  text,
  isNew = false,
  onTyping,
}: {
  text: string;
  isNew?: boolean;
  onTyping?: () => void;
}) {
  const [displayedText, setDisplayedText] = useState(isNew ? "" : text);
  const [isTyping, setIsTyping] = useState(isNew);

  useEffect(() => {
    if (!isNew) {
      setDisplayedText(text);
      setIsTyping(false);
      return;
    }

    let currentIndex = 0;
    const speed = 15; // ms per tick
    const chunkSize = 3; // characters per tick for smooth natural typing

    const interval = setInterval(() => {
      currentIndex += chunkSize;
      if (currentIndex >= text.length) {
        setDisplayedText(text);
        setIsTyping(false);
        clearInterval(interval);
      } else {
        setDisplayedText(text.slice(0, currentIndex));
        if (onTyping) onTyping();
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, isNew, onTyping]);

  return (
    <div className="relative">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {displayedText}
      </ReactMarkdown>
      {isTyping && (
        <span className="inline-block w-2 h-4 bg-blue-600 ml-1 rounded-xs animate-pulse align-middle" />
      )}
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "agent",
      text: "Hello! I am your Computer Science AI Tutor. Ask me anything about Networking or Databases.",
      timestamp: "Just now",
      isNew: false,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Auto-scroll to bottom of chat on new message or loading change
  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  const handleSend = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const queryText = (customText || input).trim();
    if (!queryText || isLoading) return;

    const timeString = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: queryText,
      timestamp: timeString,
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!customText) setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8000/query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          question: queryText,
          thread_id: "session_user_1",
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server status ${response.status}: ${errorText || response.statusText}`);
      }

      const data = await response.json();
      const answerText =
        data.answer ||
        data.response ||
        data.output ||
        data.result ||
        (typeof data === "string" ? data : JSON.stringify(data));

      const agentMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "agent",
        text: answerText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isNew: true,
      };

      setMessages((prev) => [...prev, agentMessage]);
    } catch (error: any) {
      console.error("Backend request failed:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: "agent",
          text: `⚠️ Unable to connect to backend server: ${error.message || "Network Error"}. Please check if FastAPI is running on port 8000.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          isNew: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        sender: "agent",
        text: "Chat cleared! How can I assist you with Networking or Databases today?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isNew: true,
      },
    ]);
  };

  return (
    <div className="relative flex flex-col h-screen w-full bg-slate-50 text-slate-800 font-sans overflow-hidden selection:bg-blue-100 selection:text-blue-900">
      {/* Glossy Ambient Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full bg-blue-200/40 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-emerald-200/30 blur-3xl pointer-events-none" />
      <div className="absolute top-[30%] right-[10%] w-[25%] h-[25%] rounded-full bg-indigo-200/20 blur-3xl pointer-events-none" />

      {/* FULL WIDTH TOP NAVBAR HEADER */}
      <header className="shrink-0 sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm w-full px-4 sm:px-8 py-3.5">
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative p-2.5 bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-500 rounded-2xl text-white shadow-md shadow-blue-500/20 flex items-center justify-center">
              <FontAwesomeIcon icon={faRobot} className="text-lg" />
              <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-white"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 bg-clip-text text-transparent">
                  CS Study Agent
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-blue-50 text-blue-700 rounded-full border border-blue-200/60">
                  <FontAwesomeIcon icon={faWandSparkles} className="text-[9px]" /> RAG v1.0
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Powered by LangGraph &amp; Pinecone
              </p>
            </div>
          </div>

          {/* Header Right Side Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Domain Badges */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full border border-blue-200/60">
                <FontAwesomeIcon icon={faNetworkWired} className="text-blue-500 text-xs" />
                <span className="hidden sm:inline">Networking</span>
              </span>
              <span className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 text-xs font-medium bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200/60">
                <FontAwesomeIcon icon={faDatabase} className="text-emerald-500 text-xs" />
                <span className="hidden sm:inline">Databases</span>
              </span>
            </div>

            {/* Toggle Suggested Questions Button */}
            <button
              onClick={() => setShowSuggestions(!showSuggestions)}
              type="button"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition-all duration-150 cursor-pointer ${
                showSuggestions
                  ? "bg-amber-50 text-amber-700 border-amber-200/80 shadow-2xs"
                  : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/60"
              }`}
            >
              <FontAwesomeIcon icon={faLightbulb} className={showSuggestions ? "text-amber-500" : "text-slate-400"} />
              <span className="hidden md:inline">Suggested Questions</span>
              <FontAwesomeIcon icon={showSuggestions ? faChevronUp : faChevronDown} className="text-[10px]" />
            </button>

            {/* Clear Chat Button */}
            <button
              onClick={clearChat}
              type="button"
              title="Clear conversation"
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-transparent hover:border-rose-200 transition-all duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faTrashCan} className="text-sm" />
            </button>
          </div>
        </div>
      </header>

      {/* FULL WIDTH MESSAGES SCROLL AREA */}
      <main className="relative z-10 flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 pt-6 pb-24 space-y-6 w-full scroll-smooth">
        {/* Toggleable Suggested Questions Panel */}
        {showSuggestions && (
          <div className="w-full bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-slate-900 font-semibold text-sm">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-200/60 shadow-2xs">
                  <FontAwesomeIcon icon={faLightbulb} className="text-base" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-blue-950">Suggested Questions &amp; Prompts</h2>
                  <p className="text-xs text-slate-500 font-normal">Click any topic below to query the CS RAG knowledge base instantly</p>
                </div>
              </div>
              <button
                onClick={() => setShowSuggestions(false)}
                className="text-xs text-slate-400 hover:text-slate-600 px-2.5 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Hide Panel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {SUGGESTED_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(undefined, q.text)}
                  className="flex items-start gap-3 p-3.5 text-left bg-slate-50/80 hover:bg-blue-50/80 border border-slate-200/80 hover:border-blue-300 text-slate-700 hover:text-blue-900 rounded-xl transition-all duration-200 group shadow-2xs hover:shadow-md cursor-pointer h-full"
                >
                  <div className="p-2 rounded-lg bg-white border border-slate-200/60 shrink-0 group-hover:border-blue-200 transition-colors">
                    <FontAwesomeIcon icon={q.icon} className={`text-sm ${q.color} group-hover:scale-110 transition-transform`} />
                  </div>
                  <span className="text-xs font-semibold leading-snug self-center">{q.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message List */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3.5 ${
              msg.sender === "user" ? "flex-row-reverse" : "flex-row"
            } group`}
          >
            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs shadow-md shrink-0 border ${
                msg.sender === "user"
                  ? "bg-gradient-to-tr from-blue-600 to-indigo-600 text-white border-blue-400/30 shadow-blue-500/20"
                  : "bg-white text-emerald-600 border-slate-200 shadow-slate-200/60"
              }`}
            >
              <FontAwesomeIcon icon={msg.sender === "user" ? faUser : faRobot} />
            </div>

            {/* Message Bubble Container - Full Width layout */}
            <div className="flex flex-col space-y-1.5 max-w-[95%] sm:max-w-[90%] lg:max-w-[85%]">
              <div
                className={`relative rounded-2xl pl-5 pr-10 py-4 text-sm leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/10 rounded-tr-none font-normal whitespace-pre-wrap"
                    : "bg-white/95 backdrop-blur-md text-slate-800 border border-slate-200 shadow-sm rounded-tl-none"
                }`}
              >
                {msg.sender === "agent" ? (
                  <TypewriterText
                    text={msg.text}
                    isNew={msg.isNew}
                    onTyping={scrollToBottom}
                  />
                ) : (
                  msg.text
                )}

                {/* Copy Button for Agent Messages */}
                {msg.sender === "agent" && (
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.text, msg.id)}
                    className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
                    title="Copy message"
                  >
                    <FontAwesomeIcon icon={copiedId === msg.id ? faCheck : faCopy} className="text-xs" />
                  </button>
                )}
              </div>

              {/* Timestamp */}
              {msg.timestamp && (
                <span
                  className={`text-[10px] px-1 text-slate-400 font-medium ${
                    msg.sender === "user" ? "text-right" : "text-left"
                  }`}
                >
                  {msg.timestamp}
                </span>
              )}
            </div>
          </div>
        ))}

        {/* Loading Spinner Indicator */}
        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-2xl bg-white text-emerald-600 border border-slate-200 flex items-center justify-center shadow-sm shrink-0">
              <FontAwesomeIcon icon={faRobot} />
            </div>
            <div className="bg-white/95 backdrop-blur-md border border-slate-200 text-slate-600 px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-3 text-sm shadow-sm">
              <FontAwesomeIcon icon={faSpinner} spin className="text-blue-600 text-base" />
              <span className="text-xs font-medium text-slate-600">
                Searching CS knowledge base &amp; formulating response...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* FULL WIDTH FOOTER INPUT BAR */}
      <footer className="shrink-0 relative z-20 p-4 sm:px-8 sm:py-5 bg-gradient-to-t from-slate-50 via-slate-50/90 to-transparent w-full">
        {/* Quick horizontal prompt pills */}
        <div className="w-full flex items-center gap-2 overflow-x-auto pb-2.5 scrollbar-none mb-1">
          {SUGGESTED_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(undefined, q.text)}
              className="px-3.5 py-1.5 text-xs font-semibold bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200/80 hover:border-blue-200 rounded-full shrink-0 transition-all duration-150 cursor-pointer shadow-2xs flex items-center gap-2"
            >
              <FontAwesomeIcon icon={q.icon} className={`text-xs ${q.color}`} />
              <span>{q.text}</span>
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => handleSend(e)}
          className="w-full relative flex items-center bg-white/95 backdrop-blur-md border border-slate-300 rounded-2xl p-2 shadow-lg shadow-slate-200/60 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all duration-200"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
            placeholder="Ask a question (e.g., What is the difference between TCP and UDP?)"
            className="flex-1 bg-transparent border-none text-slate-800 placeholder-slate-400 text-sm px-4 py-2.5 focus:outline-none focus:ring-0"
            disabled={isLoading}
          />

          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 text-white px-6 py-2.5 rounded-xl transition duration-200 flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 disabled:shadow-none cursor-pointer disabled:cursor-not-allowed font-medium text-xs shrink-0"
          >
            <span>Send</span>
            <FontAwesomeIcon icon={faPaperPlane} className="text-xs" />
          </button>
        </form>

        <div className="w-full flex items-center justify-between px-2 mt-2 text-[11px] text-slate-400">
          <span>Thread ID: <code className="bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded font-mono text-[10px]">session_user_1</code></span>
          <span className="flex items-center gap-1">
            <FontAwesomeIcon icon={faShieldHalved} className="text-[10px] text-slate-400" /> RAG CS Tutor API (v1.0)
          </span>
        </div>
      </footer>
    </div>
  );
}
