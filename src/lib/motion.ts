/** True when the visitor asked their system for less motion. False on the server. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The site's count-up easing: fast start, soft landing. */
export const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;
