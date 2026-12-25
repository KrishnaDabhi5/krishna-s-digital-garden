/** A page a passage or an answer sentence comes from. */
export type Source = { label: string; href: string };

/** One searchable piece of the site. FAQ passages also carry their answer, sentence by sentence. */
export type Passage = {
  id: string;
  kind: "faq" | "profile" | "project" | "post" | "service";
  source: string;
  href: string;
  text: string;
  sentences?: { text: string; source: Source }[];
  /** An FAQ entry's question and its other phrasings. */
  questions?: string[];
};

export type AskIndex = { version: 1; passages: Passage[] };
