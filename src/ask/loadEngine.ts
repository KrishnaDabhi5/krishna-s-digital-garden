import type { Engine } from "./engine";
import type { AskIndex } from "./types";

let cached: Promise<Engine> | null = null;

/**
 * The engine and the passage index, fetched on first use so neither sits in the entry chunk.
 * The promise is shared; a failed load is forgotten, so the next try fetches again.
 */
export function loadEngine(): Promise<Engine> {
  if (!cached) {
    cached = Promise.all([import("./engine"), import("@/content/generated/ask-index.json")])
      .then(([engine, index]) => engine.buildEngine(((index as { default?: unknown }).default ?? index) as AskIndex))
      .catch((error) => {
        cached = null;
        throw error;
      });
  }
  return cached;
}
