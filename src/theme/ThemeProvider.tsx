import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";

export type Theme = "day" | "night";
type Origin = { x: number; y: number };
type ThemeContextValue = { theme: Theme; toggleTheme: (origin?: Origin) => void };

type ViewTransitionLike = { ready: Promise<unknown>; finished: Promise<unknown> };
type DocumentWithTransitions = Document & { startViewTransition?: (update: () => void) => ViewTransitionLike };

const ThemeContext = createContext<ThemeContextValue | null>(null);
const REVEAL_MS = 900;
const REVEAL_EASING = "cubic-bezier(.65,0,.35,1)";

/** Day = look A "Sunlit cream", night = look B "Espresso". The inline theme-init script sets the first value. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  // The server always renders "day"; the real value is read from <html> after hydration.
  const [theme, setTheme] = useState<Theme>("day");

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "night" : "day");
  }, []);

  const toggleTheme = useCallback((origin?: Origin) => {
    const root = document.documentElement;
    const next: Theme = root.classList.contains("dark") ? "day" : "night";
    const apply = () => {
      root.classList.toggle("dark", next === "night");
      root.style.colorScheme = next === "night" ? "dark" : "light";
      try {
        localStorage.setItem("theme", next === "night" ? "dark" : "light");
      } catch {
        // Storage can be blocked (private mode); the switch still works for this visit.
      }
      setTheme(next);
    };

    const doc = document as DocumentWithTransitions;
    if (typeof doc.startViewTransition !== "function" || prefersReducedMotion()) {
      apply();
      return;
    }

    const { x, y } = origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.classList.add("vt");
    const transition = doc.startViewTransition(apply);
    transition.ready
      .then(() => {
        root.animate?.(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: REVEAL_MS, easing: REVEAL_EASING, pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    const done = () => root.classList.remove("vt");
    transition.finished.then(done, done);
  }, []);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside <ThemeProvider>");
  return value;
}
