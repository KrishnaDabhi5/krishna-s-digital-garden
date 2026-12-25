import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AskContext, DEFAULT_SUGGESTIONS, type AskOptions } from "./context";

/** Holds whether Ask Krishna is open and listens for Ctrl+K / ⌘K anywhere on the site. */
export function AskProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState(0);
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS);
  const [query, setQuery] = useState("");
  const returnFocus = useRef<HTMLElement | null>(null);

  const open = useCallback((opts: AskOptions = {}) => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSuggestions(opts.suggestions?.length ? opts.suggestions : DEFAULT_SUGGESTIONS);
    setQuery(opts.query ?? "");
    setSession((n) => n + 1);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      e.preventDefault();
      if (isOpen) setIsOpen(false);
      else open();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, open]);

  const value = useMemo(() => ({ isOpen, session, suggestions, query, open, setOpen: setIsOpen, returnFocus }), [isOpen, session, suggestions, query, open]);
  return <AskContext.Provider value={value}>{children}</AskContext.Provider>;
}
