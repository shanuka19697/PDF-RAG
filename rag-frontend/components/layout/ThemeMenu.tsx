"use client";

import { useRef, useEffect } from "react";
import { Check, Sun, Moon, Palette } from "lucide-react";
import { ThemeKey, ThemeConfig } from "@/types/theme";
import { THEMES } from "@/lib/constants";

interface ThemeMenuProps {
  currentTheme: ThemeKey;
  onSelectTheme: (theme: ThemeKey) => void;
  isOpen: boolean;
  onClose: () => void;
  darkMode: boolean;
  onToggleDarkMode: (e: React.MouseEvent<HTMLElement>) => void;
}

export function ThemeMenu({
  currentTheme,
  onSelectTheme,
  isOpen,
  onClose,
  darkMode,
  onToggleDarkMode,
}: ThemeMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      className="glass-dropdown animate-step-fade absolute right-0 top-12 z-50 w-64 rounded-2xl p-2.5 shadow-2xl"
    >
      <div className="flex items-center justify-between px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        <span className="flex items-center gap-1.5">
          <Palette className="h-3 w-3" />
          <span>Theme Palette</span>
        </span>
        <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[9px] text-indigo-500">
          {THEMES.length} Presets
        </span>
      </div>

      <div className="mt-1 space-y-1">
        {THEMES.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              onSelectTheme(t.id);
              onClose();
            }}
            type="button"
            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-xs transition ${
              currentTheme === t.id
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
            {currentTheme === t.id && (
              <Check className="h-3.5 w-3.5 text-indigo-500" />
            )}
          </button>
        ))}
      </div>

      <div className="mt-2 border-t border-slate-200/80 pt-2 dark:border-slate-800/80">
        <button
          onClick={(e) => {
            onToggleDarkMode(e);
            onClose();
          }}
          type="button"
          className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <span className="flex items-center gap-2">
            {darkMode ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-indigo-500" />
            )}
            <span>{darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}</span>
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            {darkMode ? "Dark" : "Light"}
          </span>
        </button>
      </div>
    </div>
  );
}
