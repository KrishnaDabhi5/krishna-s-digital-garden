import type { AskIndex, Passage } from "./types";

/**
 * Ask Krishna's engine: BM25 over the site's passages, then an extractive answer.
 * Every sentence it returns is a sentence from a passage (or a curated FAQ answer) and cites it.
 * Pure: no DOM, no network.
 */

export type Hit = { passage: Passage; score: number; norm: number };
export type Answer = {
  status: "answered" | "not-found";
  via: "faq" | "passages" | null;
  sentences: { text: string; cite: number }[];
  citations: { n: number; source: string; href: string }[];
  hits: Hit[];
  trace: string[];
};
export type Engine = {
  size: number;
  search(query: string, topK?: number): Hit[];
  answer(query: string, opts?: { topK?: number; threshold?: number }): Answer;
};

export const DEFAULTS = { topK: 3, threshold: 0.3 };

const K1 = 1.2;
const B = 0.75;

const STOPWORDS = new Set(
  (
    "a an and are as at be been but by can could did do does doing for from had has have having he her here hers him his how " +
    "i if in into is it its just me my of on or our ours she so some such tell than that the their them then there these they " +
    "this those to too us very was we were what when where which who whom why will with would you your yours about am any " +
    "also there's what's i'm you're it's know known familiar worked used using ever"
  ).split(" "),
);

/** Lowercase content words: split on anything not a letter or digit, drop stopwords and 1-letter tokens, strip a plural s. */
export function tokenize(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
    if (raw.length < 2 || STOPWORDS.has(raw)) continue;
    out.push(raw.length > 3 && raw.endsWith("s") && !raw.endsWith("ss") ? raw.slice(0, -1) : raw);
  }
  return out;
}

/** Split text into sentences at . ! ? followed by space and a capital, digit or quote. */
function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+(?=[\p{Lu}\p{N}"'(])/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** The sentences a passage may be quoted by: an FAQ's answer sentences, or its own text. */
function quotable(p: Passage): { text: string; source: string; href: string }[] {
  if (p.sentences) return p.sentences.map((s) => ({ text: s.text, source: s.source.label, href: s.source.href }));
  return splitSentences(p.text).map((text) => ({ text, source: p.source, href: p.href }));
}

export function buildEngine(index: AskIndex): Engine {
  const docs = index.passages.map((p) => {
    const tf = new Map<string, number>();
    const toks = tokenize(`${p.source} ${p.text}`);
    for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { passage: p, tf, len: toks.length };
  });
  const n = docs.length;
  const avgdl = docs.reduce((s, d) => s + d.len, 0) / Math.max(n, 1);
  const df = new Map<string, number>();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const idf = (t: string) => {
    const f = df.get(t) ?? 0;
    return Math.log(1 + (n - f + 0.5) / (f + 0.5));
  };

  function rank(terms: string[]): Hit[] {
    const unique = [...new Set(terms)];
    const max = unique.reduce((s, t) => s + idf(t) * (K1 + 1), 0);
    if (!unique.length || max === 0) return [];
    const hits: Hit[] = [];
    for (const d of docs) {
      let score = 0;
      for (const t of unique) {
        const f = d.tf.get(t);
        if (!f) continue;
        score += (idf(t) * f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.len) / avgdl));
      }
      if (score > 0) hits.push({ passage: d.passage, score, norm: Math.min(1, Math.max(0, score / max)) });
    }
    return hits.sort((a, b) => b.score - a.score);
  }

  function search(query: string, topK = DEFAULTS.topK): Hit[] {
    return rank(tokenize(query)).slice(0, Math.max(1, topK));
  }

  function answer(query: string, opts: { topK?: number; threshold?: number } = {}): Answer {
    const topK = opts.topK ?? DEFAULTS.topK;
    const threshold = opts.threshold ?? DEFAULTS.threshold;
    const terms = tokenize(query);
    const hits = rank(terms).slice(0, Math.max(1, topK));
    const best = hits[0]?.norm ?? 0;
    const trace = [
      `BM25 over ${n} passages`,
      `Query terms: ${terms.length ? [...new Set(terms)].join(", ") : "(none)"}`,
      `Top ${topK}: best score ${best.toFixed(2)} (threshold ${threshold.toFixed(2)})`,
    ];
    if (!hits.length || best < threshold) {
      trace.push("Below the threshold: not in my notes");
      return { status: "not-found", via: null, sentences: [], citations: [], hits, trace };
    }

    const citations: Answer["citations"] = [];
    const cite = (source: string, href: string) => {
      const found = citations.find((c) => c.source === source && c.href === href);
      if (found) return found.n;
      citations.push({ n: citations.length + 1, source, href });
      return citations.length;
    };

    const top = hits[0].passage;
    if (top.kind === "faq" && top.sentences) {
      const sentences = top.sentences.map((s) => ({ text: s.text, cite: cite(s.source.label, s.source.href) }));
      trace.push("Answer: curated FAQ");
      return { status: "answered", via: "faq", sentences, citations, hits, trace };
    }

    const want = new Set(terms);
    const sentences: Answer["sentences"] = [];
    const used = new Set<string>();
    const passagesUsed = new Set<string>();
    for (const h of hits) {
      if (h.norm < threshold) continue;
      let pick: { text: string; source: string; href: string } | null = null;
      let bestOverlap = 0;
      for (const s of quotable(h.passage)) {
        if (used.has(s.text)) continue;
        const overlap = new Set(tokenize(s.text).filter((t) => want.has(t))).size;
        if (overlap > bestOverlap) {
          bestOverlap = overlap;
          pick = s;
        }
      }
      if (!pick) continue;
      used.add(pick.text);
      passagesUsed.add(h.passage.id);
      sentences.push({ text: pick.text, cite: cite(pick.source, pick.href) });
    }
    if (!sentences.length) {
      trace.push("Below the threshold: not in my notes");
      return { status: "not-found", via: null, sentences: [], citations: [], hits, trace };
    }
    trace.push(`Answer: ${sentences.length} sentences from ${passagesUsed.size} passages`);
    return { status: "answered", via: "passages", sentences, citations, hits, trace };
  }

  return { size: n, search, answer };
}
