/**
 * Copy for the Home hero.
 * No imports on purpose: scripts/tokenize-headlines.mjs loads this file straight
 * into Node (which strips the types), so it must stand alone.
 */

export type HeroBand = { text: string; italic: string[] };
export type HeroDoor = { kicker: string; label: string; href: string; primary?: boolean };
export type Band = 0 | 1 | 2 | 3;
/** A box on the portrait, in percent of the image's width and height. */
export type Detection = { label: string; playful: string; conf: number; box: { x: number; y: number; w: number; h: number } };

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
  /** Boxes drawn over the portrait (public/images/portrait), measured on its 3:4 framing. Labels turn playful at temperature 1. */
  detections: [
    { label: "krishna", playful: "krishna (caffeinated)", conf: 0.99, box: { x: 38, y: 2.5, w: 24, h: 24 } },
    { label: "gold_chain", playful: "gold_chain (drip)", conf: 0.91, box: { x: 42, y: 28, w: 16, h: 8 } },
    { label: "laptop", playful: "laptop (47 tabs open)", conf: 0.97, box: { x: 54.5, y: 67.5, w: 34, h: 25.5 } },
  ] as Detection[],
  /** What each box says when focused or hovered on the About page, keyed by detection label. */
  notes: {
    krishna: "Krishna Dabhi · AI engineer · Surat, India (IST)",
    gold_chain: "Confidence 0.91. A style choice, not a skill.",
    laptop: "Where the chatbots and automations get built.",
  } as Record<string, string>,
  /** Says plainly that the boxes are a drawing in the style of the YOLOv8 project, not a live model run. */
  caption: "fig. 1 — detection overlay in the style of my YOLOv8 project",
};

/** Which headline a temperature shows: below 0.3, 0.7 and 1.0 are bands 0, 1 and 2; the rest is band 3. */
export function bandOf(t: number): Band {
  if (t < 0.3) return 0;
  if (t < 0.7) return 1;
  if (t < 1.0) return 2;
  return 3;
}
