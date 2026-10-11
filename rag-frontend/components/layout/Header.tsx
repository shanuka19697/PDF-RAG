"use client";

import { useState } from "react";
import {
  Bot,
  Sparkles,
  Palette,
  Sun,
  Moon,
  Download,
  RotateCcw,
  Trash2,
  PanelLeft,
  Server,
} from "lucide-react";
import { ThemeKey, ThemeConfig } from "@/types/theme";
import { ThemeMenu } from "./ThemeMenu";

interface HeaderProps {
  activeTheme: ThemeConfig;
  currentTheme: ThemeKey;
  onSelectTheme: (theme: ThemeKey) => void;
  darkMode: boolean;
  onToggleDarkMode: (e: React.MouseEvent<HTMLElement>) => void;
  onExportChat: () => void;
  onNewSession: () => void;
  onClearChat: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Header({
  activeTheme,
  currentTheme,
  onSelectTheme,
  darkMode,
  onToggleDarkMode,
  onExportChat,
  onNewSession,
  onClearChat,
  sidebarOpen,
  onToggleSidebar,
}: HeaderProps) {
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const iconBtn =
    "flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white/70 text-slate-600 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-indigo-500/60 dark:hover:text-indigo-300";

  return (
    <header className="glass sticky top-0 z-30 w-full shrink-0 border-x-0 border-t-0 px-4 py-3 sm:px-8 lg:px-12">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
        {/* Left: Sidebar Toggle + Brand */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            title={sidebarOpen ? "Collapse sidebar" : "Open sidebar"}
            aria-label="Toggle sidebar"
            className={`${iconBtn} !h-10 !w-10 shrink-0`}
          >
            <PanelLeft className="h-4 w-4" />
          </button>

          <div className="flex min-w-0 items-center gap-3.5">
            <div
              className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr ${activeTheme.gradient} text-white shadow-lg shadow-indigo-500/30 transition-all duration-300`}
            >
              <Bot className="h-6 w-6" />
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
                  <Sparkles className="h-3 w-3" />
                  RAG Enterprise
                </span>
              </div>

              <div className="mt-0.5 flex items-center gap-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  Pinecone Vector DB
                </span>
                <span className="hidden text-slate-300 sm:inline dark:text-slate-700">•</span>
                <span className="hidden items-center gap-1 text-[11px] sm:inline-flex">
                  <Server className="h-3 w-3 text-indigo-400" />
                  LangGraph Orchestrator
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Theme Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu((prev) => !prev)}
              type="button"
              title="Change color theme palette"
              aria-label="Change color theme"
              className={`${iconBtn} lg:w-auto lg:gap-2 lg:px-3 lg:text-xs lg:font-semibold`}
            >
              <Palette className="h-4 w-4 text-indigo-400" />
              <span className="hidden lg:inline">{activeTheme.name.split(" ")[0]}</span>
              <span className={`h-2.5 w-2.5 rounded-full ${activeTheme.dotColor} shadow-sm`} />
            </button>

            <ThemeMenu
              currentTheme={currentTheme}
              onSelectTheme={onSelectTheme}
              isOpen={showThemeMenu}
              onClose={() => setShowThemeMenu(false)}
              darkMode={darkMode}
              onToggleDarkMode={onToggleDarkMode}
            />
          </div>

          {/* Export to Markdown */}
          <button
            onClick={onExportChat}
            type="button"
            title="Export conversation to Markdown transcript"
            aria-label="Export transcript"
            className={`${iconBtn} lg:w-auto lg:gap-2 lg:px-3.5 lg:text-xs lg:font-semibold`}
          >
            <Download className="h-4 w-4 text-indigo-400" />
            <span className="hidden lg:inline">Export</span>
          </button>

          {/* Dark / Light Toggle */}
          <button
            onClick={onToggleDarkMode}
            type="button"
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            aria-label="Toggle theme mode"
            className={`${iconBtn} group relative overflow-hidden`}
          >
            {darkMode ? (
              <Sun className="h-4 w-4 text-amber-400 transition-transform duration-500 group-hover:rotate-45" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-500 transition-transform duration-500 group-hover:rotate-12" />
            )}
          </button>

          {/* New Chat Session */}
          <button
            onClick={onNewSession}
            type="button"
            title="Start new discussion session"
            aria-label="New session"
            className={`${iconBtn} sm:w-auto sm:gap-2 sm:px-3.5 sm:text-xs sm:font-semibold`}
          >
            <RotateCcw className="h-4 w-4 text-indigo-400" />
            <span className="hidden sm:inline">New</span>
          </button>

          {/* Clear Current Chat */}
          <button
            onClick={onClearChat}
            type="button"
            title="Clear active messages"
            aria-label="Clear active messages"
            className={`${iconBtn} hover:!border-rose-300 hover:!text-rose-500 dark:hover:!border-rose-900 dark:hover:!text-rose-400`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
