export const MAX_CHARS = 2000;

export type Tokenizer = { encode(text: string): number[]; decode(ids: number[]): string };
export type Piece = { id: number; text: string; startsWord: boolean };

let cached: Promise<Tokenizer> | null = null;

/** GPT-4o's o200k_base encoding, fetched on first use. A failed load is forgotten so the next try fetches again. */
export function loadTokenizer(): Promise<Tokenizer> {
  if (!cached) {
    cached = import("gpt-tokenizer/encoding/o200k_base")
      .then((m) => ({ encode: (text: string) => m.encode(text), decode: (ids: number[]) => m.decode(ids) }))
      .catch((error) => {
        cached = null;
        throw error;
      });
  }
  return cached;
}

/** One piece per token id. A byte that is not valid text on its own (part of an emoji or a script's letter) shows as �. */
export function pieces(ids: number[], decode: (ids: number[]) => string): Piece[] {
  return ids.map((id, i) => {
    const raw = decode([id]);
    const text = raw.includes("\uFFFD") ? "�" : raw;
    return { id, text, startsWord: i === 0 || /^\s/.test(text) };
  });
}

/** Characters as a reader counts them (code points, so 👋 is one). */
export const charCount = (text: string) => Array.from(text).length;

/** The first `max` characters, never splitting an emoji. */
export const clip = (text: string, max = MAX_CHARS) => (charCount(text) > max ? Array.from(text).slice(0, max).join("") : text);
