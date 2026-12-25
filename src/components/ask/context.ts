import { createContext, useContext, useMemo, type MutableRefObject } from "react";

export const DEFAULT_SUGGESTIONS = [
  "What do you build?",
  "Are you open to remote work?",
  "Tell me about the RAG chatbots",
  "How do I hire you?",
];

export type AskOptions = { suggestions?: string[]; query?: string };

export type AskState = {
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

export const AskContext = createContext<AskState | null>(null);

export function useAskState(): AskState {
  const ctx = useContext(AskContext);
  if (!ctx) throw new Error("Ask Krishna is used outside AskProvider");
  return ctx;
}

/** Open Ask Krishna, optionally with its own suggested questions or a question to ask at once. */
export function useAsk(): { open(opts?: AskOptions): void } {
  const { open } = useAskState();
  return useMemo(() => ({ open }), [open]);
}
