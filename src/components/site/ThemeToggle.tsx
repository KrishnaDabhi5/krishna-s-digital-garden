import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/theme/ThemeProvider";

/** Moon by day, sun by night. Icons switch in CSS so server and client markup match. */
export function ThemeToggle() {
  const { toggleTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label="Switch between day and night mode"
      title="Day / night"
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const fromPointer = event.clientX !== 0 || event.clientY !== 0;
        toggleTheme(
          fromPointer
            ? { x: event.clientX, y: event.clientY }
            : { x: box.left + box.width / 2, y: box.top + box.height / 2 },
        );
      }}
    >
      <Moon className="theme-icon-moon h-4 w-4" aria-hidden="true" />
      <Sun className="theme-icon-sun h-4 w-4" aria-hidden="true" />
    </button>
  );
}
