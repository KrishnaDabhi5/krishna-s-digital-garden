import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";

export const DEFAULT_SUGGESTIONS = [
  "What do you build?",
  "Are you open to remote work?",
  "Tell me about the RAG chatbots",
  "How do I hire you?",
];

export type AskOptions = { suggestions?: string[]; query?: string };

type AskState = {
  isOpen: boolean;
  /** Bumped on every open, so the palette starts fresh each time. */
  session: number;
  suggestions: string[];
  query: string;
  open(opts?: AskOptions): void;
  setOpen(open: boolean): void;
  /** What had focus when the palette opened; focus goes back there when it closes. */
  returnFocus: MutableRefObject<HTMLElement | null>;
};

const AskContext = createContext<AskState | null>(null);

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

function useAskState(): AskState {
  const ctx = useContext(AskContext);
  if (!ctx) throw new Error("Ask Krishna is used outside AskProvider");
  return ctx;
}

/** Open Ask Krishna, optionally with its own suggested questions or a question to ask at once. */
export function useAsk(): { open(opts?: AskOptions): void } {
  const { open } = useAskState();
  return useMemo(() => ({ open }), [open]);
}

export { useAskState };
