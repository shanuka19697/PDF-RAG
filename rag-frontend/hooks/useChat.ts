import { useState, useEffect, useRef, useCallback, useMemo, useSyncExternalStore } from "react";
import { Message, ChatSession, FeedbackType } from "@/types/chat";
import { INITIAL_MESSAGES, STORAGE_KEYS, API_URL } from "@/lib/constants";
import { queryRAGBackend } from "@/lib/api";
import { formatTime, generateSessionId, exportChatToMarkdown } from "@/lib/utils";

const emptySubscribe = () => () => {};

function upsertSession(
  prevSessions: ChatSession[],
  threadId: string,
  messages: Message[]
): ChatSession[] {
  const firstUserMsg = messages.find((m) => m.sender === "user");
  const title = firstUserMsg
    ? firstUserMsg.text.slice(0, 32) + (firstUserMsg.text.length > 32 ? "…" : "")
    : "New Discussion";

  const normalizedMessages = messages.map((m) => ({ ...m, isNew: false }));
  const existingIndex = prevSessions.findIndex((s) => s.id === threadId);

  if (existingIndex >= 0) {
    const updated = [...prevSessions];
    updated[existingIndex] = {
      ...updated[existingIndex],
      title: title || updated[existingIndex].title,
      messages: normalizedMessages,
    };
    return updated;
  }

  return [
    {
      id: threadId,
      title,
      createdAt: formatTime(),
      messages: normalizedMessages,
    },
    ...prevSessions,
  ];
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [threadId, setThreadId] = useState<string>("session_user_1");
  const [savedSessions, setSavedSessions] = useState<ChatSession[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Load chat state from localStorage after hydration
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const savedThread = localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION_ID);
        const activeId = savedThread || generateSessionId();
        setThreadId(activeId);
        if (!savedThread) {
          localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION_ID, activeId);
        }

        const storedSessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
        if (storedSessions) {
          const parsed = JSON.parse(storedSessions);
          if (Array.isArray(parsed)) {
            setSavedSessions(parsed);
          }
        }

        const savedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES);
        if (savedMessages) {
          const parsed = JSON.parse(savedMessages);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages(parsed.map((m: Message) => ({ ...m, isNew: false })));
          }
        }

        const savedSidebar = localStorage.getItem(STORAGE_KEYS.SIDEBAR_OPEN);
        if (savedSidebar !== null) {
          setSidebarOpen(JSON.parse(savedSidebar));
        }
      } catch (e) {
        console.warn("Could not load chat history from localStorage:", e);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const sessions = useMemo(
    () =>
      isMounted ? upsertSession(savedSessions, threadId, messages).slice(0, 30) : savedSessions,
    [savedSessions, threadId, messages, isMounted]
  );

  // Save messages and session list to localStorage
  useEffect(() => {
    if (!isMounted) return;
    try {
      localStorage.setItem(
        STORAGE_KEYS.MESSAGES,
        JSON.stringify(messages.map((m) => ({ ...m, isNew: false })))
      );
      localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION_ID, threadId);
      localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
    } catch (e) {
      console.warn("Could not persist messages:", e);
    }
  }, [messages, threadId, sessions, isMounted]);

  // Save sidebar preference
  useEffect(() => {
    if (!isMounted) return;
    try {
      localStorage.setItem(STORAGE_KEYS.SIDEBAR_OPEN, JSON.stringify(sidebarOpen));
    } catch {
      // ignore
    }
  }, [sidebarOpen, isMounted]);

  // Multi-step progress animation ticker
  useEffect(() => {
    if (!isLoading) return;
    const interval = setInterval(() => {
      setLoadingStep((s) => Math.min(s + 1, 3));
    }, 1250);
    return () => clearInterval(interval);
  }, [isLoading]);

  // Send query to backend
  const sendMessage = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || isLoading) return;

      const userMsgId = `${Date.now()}-u`;
      const time = formatTime();

      setMessages((prev) => [
        ...prev,
        {
          id: userMsgId,
          sender: "user",
          text: question,
          timestamp: time,
        },
      ]);

      setIsLoading(true);
      setLoadingStep(0);
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const timeoutId = setTimeout(() => controller.abort(), 65000);

      try {
        const response = await queryRAGBackend(question, threadId, controller.signal);

        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-a`,
            sender: "agent",
            text: response.answer,
            timestamp: formatTime(),
            isNew: true,
            sources: response.sources,
            latencyMs: response.latencyMs,
          },
        ]);
      } catch (err: unknown) {
        const isAbort = err instanceof Error && err.name === "AbortError";
        const errorText = isAbort
          ? "The query timed out after 60 seconds."
          : err instanceof Error
            ? err.message
            : "Could not reach the RAG backend.";

        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-e`,
            sender: "agent",
            text: `⚠️ **Service Notice:**\n\n${errorText}\n\nPlease check that your RAG backend server is healthy at \`${API_URL}\`.`,
            timestamp: formatTime(),
            isNew: true,
          },
        ]);
      } finally {
        clearTimeout(timeoutId);
        abortControllerRef.current = null;
        setIsLoading(false);
        setLoadingStep(0);
      }
    },
    [isLoading, threadId]
  );

  // Regenerate response
  const regenerateMessage = useCallback(
    (msgIndex: number) => {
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
      void sendMessage(question);
    },
    [isLoading, messages, sendMessage]
  );

  // Message feedback
  const handleFeedback = useCallback((msgId: string, type: FeedbackType) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId ? { ...m, feedback: m.feedback === type ? null : type } : m
      )
    );
  }, []);

  // Clear current chat
  const clearChat = useCallback(() => {
    setMessages([
      {
        id: Date.now().toString(),
        sender: "agent",
        text: "✨ Conversation cleared. What computer science topic would you like to explore next?",
        timestamp: formatTime(),
        isNew: true,
      },
    ]);
  }, []);

  // Start brand new session
  const startNewSession = useCallback(() => {
    setSavedSessions(sessions);
    const newId = generateSessionId();
    setThreadId(newId);
    setMessages(INITIAL_MESSAGES);
  }, [sessions]);

  // Switch to an existing session from history
  const switchSession = useCallback(
    (sessionId: string) => {
      if (sessionId === threadId) return;
      setSavedSessions(sessions);
      const target = sessions.find((s) => s.id === sessionId);
      if (target) {
        setThreadId(target.id);
        setMessages(target.messages.length > 0 ? target.messages : INITIAL_MESSAGES);
      }
    },
    [sessions, threadId]
  );

  // Delete a session from history
  const deleteSession = useCallback(
    (sessionId: string) => {
      setSavedSessions((prev) => {
        const next = prev.filter((s) => s.id !== sessionId);
        try {
          localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      if (sessionId === threadId) {
        const newId = generateSessionId();
        setThreadId(newId);
        setMessages(INITIAL_MESSAGES);
      }
    },
    [threadId]
  );

  // Export current session
  const exportChat = useCallback(() => {
    exportChatToMarkdown(messages, threadId);
  }, [messages, threadId]);

  return {
    messages,
    setMessages,
    threadId,
    sessions,
    isLoading,
    loadingStep,
    sidebarOpen,
    setSidebarOpen,
    sendMessage,
    regenerateMessage,
    handleFeedback,
    clearChat,
    startNewSession,
    switchSession,
    deleteSession,
    exportChat,
    isMounted,
  };
}
