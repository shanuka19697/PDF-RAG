"use client";

import {
  Plus,
  MessageSquare,
  Trash2,
  Database,
  Server,
  Shield,
  Layers,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  BookOpen,
} from "lucide-react";
import { ChatSession } from "@/types/chat";
import { ThemeConfig } from "@/types/theme";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onNewSession: () => void;
  themeConfig: ThemeConfig;
}

export function Sidebar({
  isOpen,
  onToggle,
  sessions,
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  onNewSession,
  themeConfig,
}: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onToggle}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200/80 bg-white/90 backdrop-blur-2xl transition-all duration-300 dark:border-slate-800/80 dark:bg-slate-950/90 lg:static ${
          isOpen ? "w-72 translate-x-0" : "-translate-x-full lg:w-0 lg:translate-x-0 lg:overflow-hidden lg:border-r-0"
        }`}
      >
        {/* Top Header inside Sidebar */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 px-4 dark:border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className={`flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr ${themeConfig.gradient} text-white shadow-md shadow-indigo-500/20`}>
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
                Workspace Hub
              </div>
              <div className="text-[10px] text-slate-400 dark:text-slate-500">
                CS Knowledge Lake
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggle}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        {/* New Session Action */}
        <div className="p-3">
          <button
            type="button"
            onClick={onNewSession}
            className={`group flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r ${themeConfig.gradient} p-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition duration-200 hover:scale-[1.02] active:scale-[0.98]`}
          >
            <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
            <span>New Discussion</span>
          </button>
        </div>

        {/* Sessions History List */}
        <div className="flex-1 overflow-y-auto px-3 py-2">
          <div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Discussion History ({sessions.length})
          </div>

          <div className="space-y-1">
            {sessions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400 dark:border-slate-800">
                No previous sessions yet
              </div>
            ) : (
              sessions.map((session) => {
                const isActive = session.id === activeSessionId;
                return (
                  <div
                    key={session.id}
                    className={`group relative flex items-center justify-between rounded-xl px-2.5 py-2 text-xs transition ${
                      isActive
                        ? "bg-slate-200/90 font-semibold text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                        : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSession(session.id)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                    >
                      <MessageSquare
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? "text-indigo-500" : "text-slate-400"
                        }`}
                      />
                      <span className="truncate">{session.title}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(session.id);
                      }}
                      title="Delete thread"
                      aria-label="Delete thread"
                      className="ml-1 cursor-pointer rounded p-1 text-slate-400 opacity-0 transition hover:text-rose-500 group-hover:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Pinned Architecture Knowledge Base Card */}
        <div className="border-t border-slate-200/80 p-3 dark:border-slate-800/80">
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
            <div className="mb-2 flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-indigo-500" />
                <span>Knowledge Nodes</span>
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                Online
              </span>
            </div>

            <div className="space-y-1.5 text-[10px] text-slate-500 dark:text-slate-400">
              <div className="flex items-center justify-between">
                <span>Vector DB:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">Pinecone Cloud</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Orchestrator:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">LangGraph v1.0</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Security:</span>
                <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                  <Shield className="h-2.5 w-2.5" />
                  SOC-2 Ready
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
