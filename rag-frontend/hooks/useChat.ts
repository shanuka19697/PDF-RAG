import { useState, useEffect, useRef, useCallback } from "react";
import { Message, ChatSession, FeedbackType } from "@/types/chat";
import { INITIAL_MESSAGES, STORAGE_KEYS, API_URL } from "@/lib/constants";
import { queryRAGBackend } from "@/lib/api";
import { formatTime, generateSessionId, exportChatToMarkdown } from "@/lib/utils";

export function useChat() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [threadId, setThreadId] = useState<string>("session_user_1");
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Load chat state from localStorage
  useEffect(() => {
    setIsMounted(true);
    try {
      const savedThread = localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION_ID);
      const activeId = savedThread || generateSessionId();
      setThreadId(activeId);
      if (!savedThread) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION_ID, activeId);
      }

      const savedSessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
      if (savedSessions) {
        const parsed = JSON.parse(savedSessions);
        if (Array.isArray(parsed)) {
          setSessions(parsed);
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
  }, []);

  // Save messages to localStorage and update session title
  useEffect(() => {
    if (!isMounted) return;
    try {
      localStorage.setItem(
        STORAGE_KEYS.MESSAGES,
        JSON.stringify(messages.map((m) => ({ ...m, isNew: false })))
      );
      localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION_ID, threadId);

      // Upsert current session in sessions list
      setSessions((prevSessions) => {
        const firstUserMsg = messages.find((m) => m.sender === "user");
        const title = firstUserMsg
          ? firstUserMsg.text.slice(0, 32) + (firstUserMsg.text.length > 32 ? "…" : "")
          : "New Discussion";

        const existingIndex = prevSessions.findIndex((s) => s.id === threadId);
        let updated: ChatSession[];

        if (existingIndex >= 0) {
          updated = [...prevSessions];
          updated[existingIndex] = {
            ...updated[existingIndex],
            title: title || updated[existingIndex].title,
            messages: messages.map((m) => ({ ...m, isNew: false })),
          };
        } else {
          updated = [
            {
              id: threadId,
              title,
              createdAt: formatTime(),
              messages: messages.map((m) => ({ ...m, isNew: false })),
            },
            ...prevSessions,
          ];
        }

        try {
          localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(updated.slice(0, 30)));
        } catch {
          // ignore storage quota
        }
        return updated;
      });
    } catch (e) {
      console.warn("Could not persist messages:", e);
    }
  }, [messages, threadId, isMounted]);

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
    if (!isLoading) {
      setLoadingStep(0);
      return;
    }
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
      } catch (err: any) {
        const isAbort = err?.name === "AbortError";
        const errorText = isAbort
          ? "The query timed out after 60 seconds."
          : err?.message || "Could not reach the RAG backend.";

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
    const newId = generateSessionId();
    setThreadId(newId);
    setMessages(INITIAL_MESSAGES);
  }, []);

  // Switch to an existing session from history
  const switchSession = useCallback(
    (sessionId: string) => {
      if (sessionId === threadId) return;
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
      setSessions((prev) => {
        const next = prev.filter((s) => s.id !== sessionId);
        try {
          localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      if (sessionId === threadId) {
        startNewSession();
      }
    },
    [threadId, startNewSession]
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
