import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useAsk } from "./AskProvider";

/** True on Macs, iPhones and iPads, where the shortcut is ⌘K. */
export function isApple(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/i.test(`${navigator.platform} ${navigator.userAgent}`);
}

/** The header's "Ask Krishna" button. The shortcut label appears after mount; below 980px it is an icon. */
export function AskButton() {
  const { open } = useAsk();
  const [apple, setApple] = useState<boolean | null>(null);
  useEffect(() => setApple(isApple()), []);
  return (
    <button type="button" className="ask-btn" aria-label="Ask Krishna" aria-keyshortcuts={apple ? "Meta+K" : "Control+K"} onClick={() => open()}>
      <Search className="h-4 w-4" aria-hidden="true" />
      <span className="ask-btn__label">Ask Krishna</span>
      {apple !== null && <kbd className="ask-btn__kbd">{apple ? "⌘K" : "Ctrl K"}</kbd>}
    </button>
  );
}
