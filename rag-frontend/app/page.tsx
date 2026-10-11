"use client";

import { useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import { useSpeech } from "@/hooks/useSpeech";
import { useChat } from "@/hooks/useChat";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { CircleRipple } from "@/components/layout/CircleRipple";
import { ChatContainer } from "@/components/chat/ChatContainer";
import { ChatComposer } from "@/components/chat/ChatComposer";

export default function ChatPage() {
  const [input, setInput] = useState("");

  const {
    darkMode,
    theme,
    setTheme,
    activeTheme,
    circleRipple,
    toggleDarkModeWithCircle,
  } = useTheme();

  const {
    isListening,
    speakingMsgId,
    toggleSpeechRecognition,
    toggleSpeechSynthesis,
    stopAllSpeech,
  } = useSpeech();

  const {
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
  } = useChat();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput("");
  };

  const handleVoiceInput = () => {
    toggleSpeechRecognition((spokenText) => {
      setInput((prev) => (prev ? `${prev} ${spokenText}` : spokenText));
    });
  };

  const handleClear = () => {
    stopAllSpeech();
    clearChat();
  };

  return (
    <div className="relative flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      {/* Radial circle-fill ripple overlay for smooth mode switching */}
      <CircleRipple
        active={circleRipple.active}
        x={circleRipple.x}
        y={circleRipple.y}
        radius={circleRipple.radius}
        isDark={circleRipple.isDark}
      />

      {/* Ambient background with theme-driven aurora colors */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className={`aurora-blob aurora-blob-1 -left-[10%] -top-[18%] h-[55%] w-[55%] ${activeTheme.blobColors.b1}`}
        />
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

      {/* Enterprise Collapsible Workspace Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((v) => !v)}
        sessions={sessions}
        activeSessionId={threadId}
        onSelectSession={switchSession}
        onDeleteSession={deleteSession}
        onNewSession={startNewSession}
        themeConfig={activeTheme}
      />

      {/* Main Conversational Workspace */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Header Bar */}
        <Header
          activeTheme={activeTheme}
          currentTheme={theme}
          onSelectTheme={setTheme}
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkModeWithCircle}
          onExportChat={exportChat}
          onNewSession={startNewSession}
          onClearChat={handleClear}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
        />

        {/* Chat Stream Area */}
        <ChatContainer
          messages={messages}
          setMessages={setMessages}
          isLoading={isLoading}
          loadingStep={loadingStep}
          themeConfig={activeTheme}
          speakingMsgId={speakingMsgId}
          onToggleSpeech={toggleSpeechSynthesis}
          onFeedback={handleFeedback}
          onRegenerate={regenerateMessage}
          onSendPrompt={sendMessage}
        />

        {/* Input Composer Footer */}
        <ChatComposer
          input={input}
          setInput={setInput}
          onSubmit={handleSubmit}
          onSendPrompt={sendMessage}
          isLoading={isLoading}
          isListening={isListening}
          onToggleSpeech={handleVoiceInput}
          threadId={threadId}
          themeConfig={activeTheme}
        />
      </div>
    </div>
  );
}