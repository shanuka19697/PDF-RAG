import { ThemeConfig } from "@/types/theme";
import { FeaturedTopic, Message } from "@/types/chat";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/query";

export const STORAGE_KEYS = {
  MESSAGES: "cs_rag_chat_messages",
  SESSIONS: "cs_rag_saved_sessions",
  CURRENT_SESSION_ID: "cs_rag_thread_id",
  DARK_MODE: "cs_rag_dark_mode",
  ACTIVE_THEME: "cs_rag_active_theme",
  SIDEBAR_OPEN: "cs_rag_sidebar_state",
} as const;

export const THEMES: ThemeConfig[] = [
  {
    id: "nebula",
    name: "Nebula Cosmic",
    tagline: "Indigo & Electric Cyan",
    badge: "Enterprise",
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
    badge: "Security",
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
    badge: "Futuristic",
    dotColor: "bg-purple-500",
    gradient: "from-purple-600 via-pink-600 to-blue-500",
    blobColors: {
      b1: "bg-purple-400/35 dark:bg-purple-600/25",
      b2: "bg-pink-300/35 dark:bg-pink-500/20",
      b3: "bg-blue-300/30 dark:bg-blue-600/20",
    },
  },
];

export const FEATURED_TOPICS: FeaturedTopic[] = [
  {
    title: "Networking Protocols",
    subtitle: "TCP/UDP, 3-Way Handshake, OSI Model & Flow Control",
    prompt: "Explain the TCP 3-Way Handshake step-by-step with packet flags and sequence numbers.",
    category: "networking",
    badge: "Networking",
    gradient: "from-blue-500 to-cyan-400",
    glow: "shadow-blue-500/30",
  },
  {
    title: "Database Internals",
    subtitle: "ACID Guarantees, B+ Tree Indexing & WAL Logging",
    prompt: "What is B-Tree Indexing in Relational Databases and how does it optimize disk I/O queries?",
    category: "database",
    badge: "Databases",
    gradient: "from-emerald-500 to-teal-400",
    glow: "shadow-emerald-500/30",
  },
  {
    title: "Operating Systems",
    subtitle: "Process Scheduling, Virtual Memory & Thread Concurrency",
    prompt: "Compare Processes vs Threads in Linux OS with virtual memory space differences and IPC.",
    category: "os",
    badge: "OS Core",
    gradient: "from-purple-500 to-indigo-400",
    glow: "shadow-purple-500/30",
  },
  {
    title: "System Architecture",
    subtitle: "Load Balancing, Caching Strategies & CAP Theorem",
    prompt: "Explain the CAP Theorem and architectural trade-offs between Strong Consistency and High Availability.",
    category: "architecture",
    badge: "System Design",
    gradient: "from-amber-400 to-orange-500",
    glow: "shadow-amber-500/30",
  },
];

export const INITIAL_MESSAGES: Message[] = [
  {
    id: "welcome-1",
    sender: "agent",
    text: "👋 **Welcome to CS Study Copilot Enterprise Edition.**\n\nI am your intelligent Tree-of-Thought RAG Assistant for Computer Science & Software Engineering. I provide answers grounded in verified textbooks and academic papers with complete source citations.\n\nAsk me anything about **Computer Networking**, **Database Internals**, **Operating Systems**, or **High-Scale System Architecture**.",
    timestamp: "Just now",
    isNew: false,
    sources: [
      {
        id: "src-kurose-ross",
        title: "Kurose & Ross - Computer Networking: A Top-Down Approach (8th Ed), Ch. 3",
        content:
          "Transport layer protocols provide logical communication between application processes running on different hosts. TCP is connection-oriented, reliable, and provides congestion control, while UDP is connectionless and lightweight.",
        score: 0.96,
        sourceType: "Pinecone Vector Index",
      },
      {
        id: "src-silberschatz-db",
        title: "Silberschatz, Korth, Sudarshan - Database System Concepts (7th Ed), Ch. 14",
        content:
          "B-Tree index structures maintain balanced search trees where node access cost is minimized for secondary storage retrieval, guaranteeing O(log n) lookup, insertion, and deletion times.",
        score: 0.92,
        sourceType: "Pinecone Vector Index",
      },
    ],
  },
];
