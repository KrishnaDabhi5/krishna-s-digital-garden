/**
 * Copy for the Home hero.
 * No imports on purpose: scripts/tokenize-headlines.mjs loads this file straight
 * into Node (which strips the types), so it must stand alone.
 */

export type HeroBand = { text: string; italic: string[] };
export type HeroDoor = { kicker: string; label: string; href: string; primary?: boolean };
export type Band = 0 | 1 | 2 | 3;

export const HERO = {
  eyebrow: "Open to remote roles · freelance · contract — Surat, India (IST)",
  temperature: { min: 0, max: 1.3, step: 0.05, initial: 0.45 },
  /** One headline per temperature band, calm to playful. `italic` lists the words set in italics. */
  bands: [
    { text: "AI Engineer — LLMs, RAG & workflow automation.", italic: [] },
    { text: "I build AI that does the boring work.", italic: ["boring"] },
    { text: "Agents that read the PDFs, so your team doesn't.", italic: ["PDFs"] },
    { text: "I turn coffee into agents that run your Mondays.", italic: ["coffee"] },
  ] as HeroBand[],
  lede: "AI engineer building LLM apps, RAG systems and workflow automation. 10+ solutions shipped for startups and businesses across the US, Canada and Europe.",
  doors: [
    { kicker: "Hiring?", label: "See experience & résumé", href: "/about#experience", primary: true },
    { kicker: "Have a project?", label: "Let's scope it together", href: "/contact?intent=project" },
  ] as HeroDoor[],
};

/** Which headline a temperature shows: below 0.3, 0.7 and 1.0 are bands 0, 1 and 2; the rest is band 3. */
export function bandOf(t: number): Band {
  if (t < 0.3) return 0;
  if (t < 0.7) return 1;
  if (t < 1.0) return 2;
  return 3;
}
