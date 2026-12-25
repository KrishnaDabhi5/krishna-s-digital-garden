import type { ReactNode } from "react";
import { useAsk } from "./AskProvider";

/** A button that opens Ask Krishna, with its own suggested questions if given. */
export function AskLink({ suggestions, children, className = "ask-cta" }: { suggestions?: string[]; children: ReactNode; className?: string }) {
  const { open } = useAsk();
  return (
    <button type="button" className={className} onClick={() => open({ suggestions })}>
      {children}
    </button>
  );
}
