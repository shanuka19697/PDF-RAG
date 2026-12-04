import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { ThemeKey, ThemeConfig } from "@/types/theme";
import { THEMES, STORAGE_KEYS } from "@/lib/constants";

const emptySubscribe = () => () => {};

interface CircleRippleState {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  isDark: boolean;
}

export function useTheme() {
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [theme, setTheme] = useState<ThemeKey>("nebula");
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [circleRipple, setCircleRipple] = useState<CircleRippleState>({
    active: false,
    x: 0,
    y: 0,
    radius: 0,
    isDark: false,
  });

  const activeTheme: ThemeConfig = THEMES.find((t) => t.id === theme) || THEMES[0];

  // Hydrate theme and dark mode from localStorage on mount
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const savedDark = localStorage.getItem(STORAGE_KEYS.DARK_MODE);
        if (savedDark !== null) {
          setDarkMode(JSON.parse(savedDark));
        } else {
          const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
          setDarkMode(prefersDark);
        }

        const savedTheme = localStorage.getItem(STORAGE_KEYS.ACTIVE_THEME) as ThemeKey;
        if (savedTheme && THEMES.some((t) => t.id === savedTheme)) {
          setTheme(savedTheme);
        }
      } catch (e) {
        console.warn("Could not read theme settings from localStorage:", e);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Sync DOM with dark mode and theme
  useEffect(() => {
    if (!isMounted) return;
    document.documentElement.classList.toggle("dark", darkMode);
    document.documentElement.setAttribute("data-theme", theme);

    try {
      localStorage.setItem(STORAGE_KEYS.DARK_MODE, JSON.stringify(darkMode));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_THEME, theme);
    } catch (e) {
      console.warn("Could not save theme settings to localStorage:", e);
    }
  }, [darkMode, theme, isMounted]);

  // Smooth circular fill animation for dark/light toggle
  const toggleDarkModeWithCircle = useCallback((event?: React.MouseEvent<HTMLElement>) => {
    if (typeof window === "undefined") return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    if (event?.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      x = Math.round(rect.left + rect.width / 2);
      y = Math.round(rect.top + rect.height / 2);
    }

    const maxRadius = Math.ceil(
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      )
    );

    const nextDark = !darkMode;
    const docWithTransitions = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (typeof docWithTransitions.startViewTransition === "function") {
      const transition = docWithTransitions.startViewTransition(() => {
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
      // Fallback ripple overlay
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
  }, [darkMode]);

  return {
    darkMode,
    setDarkMode,
    theme,
    setTheme,
    activeTheme,
    circleRipple,
    toggleDarkModeWithCircle,
    isMounted,
  };
}
