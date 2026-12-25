/**
 * What search engines and AI answer engines can read from a page's HTML: twelve checks, each with a reason.
 * Pure apart from the parser, which is passed in (the browser's DOMParser by default). Never throws.
 */

export const CHECK_IDS = ["title", "description", "h1", "headings", "canonical", "robots", "lang", "open-graph", "json-ld", "faq", "alt", "content"] as const;
export type CheckId = (typeof CHECK_IDS)[number];
export type Check = { id: CheckId; label: string; status: "pass" | "warn" | "fail"; detail: string; fix?: string };

const LABELS: Record<CheckId, string> = {
  title: "Title",
  description: "Meta description",
  h1: "One h1",
  headings: "Heading order",
  canonical: "Canonical URL",
  robots: "Indexable",
  lang: "Language",
  "open-graph": "Open Graph",
  "json-ld": "Structured data (JSON-LD)",
  faq: "FAQ or HowTo markup",
  alt: "Image alt text",
  content: "Enough text",
};

const meta = (doc: Document, attr: "name" | "property", key: string) =>
  [...doc.querySelectorAll(`meta[${attr}]`)].find((m) => m.getAttribute(attr)!.trim().toLowerCase() === key)?.getAttribute("content")?.trim() ?? "";
const len = (s: string) => Array.from(s).length;
const countWords = (s: string) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;

/** Every @type in a JSON-LD value, including those inside @graph and nested objects. */
function types(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => types(v, out));
  else if (value && typeof value === "object") {
    const t = (value as Record<string, unknown>)["@type"];
    if (typeof t === "string") out.push(t);
    else if (Array.isArray(t)) t.forEach((x) => typeof x === "string" && out.push(x));
    Object.values(value).forEach((v) => typeof v === "object" && types(v, out));
  }
  return out;
}

const UNSHOWN = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);

/** Words a reader sees: counted per text node, skipping script, style, noscript and template. */
function visibleWords(doc: Document, root: Element): number {
  const walker = doc.createTreeWalker(root, 0x1 | 0x4, {
    acceptNode: (node) => (node.nodeType === 1 && UNSHOWN.has((node as Element).tagName) ? 2 : 1), // reject the subtree : accept
  });
  let n = 0;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeType === 3) n += countWords(node.nodeValue ?? "");
  return n;
}

const defaultParse = (html: string) => new DOMParser().parseFromString(html, "text/html");

export function checkPage(html: string, parse: (html: string) => Document = defaultParse): Check[] {
  let doc: Document;
  try {
    doc = parse(html ?? "");
  } catch {
    doc = parse("");
  }
  const out: Check[] = [];
  const add = (id: CheckId, status: Check["status"], detail: string, fix?: string) => out.push({ id, label: LABELS[id], status, detail, ...(fix && status !== "pass" ? { fix } : {}) });

  // title
  const titles = doc.querySelectorAll("head title, title");
  const title = doc.querySelector("title")?.textContent?.trim() ?? "";
  if (!titles.length || !title) add("title", "fail", "No <title>.", "Add a <title> of 10–60 characters that says what the page is.");
  else if (titles.length > 1) add("title", "warn", `${titles.length} <title> elements; engines read only one.`, "Keep one <title>.");
  else if (len(title) < 10 || len(title) > 60) add("title", "warn", `"${title}" is ${len(title)} characters.`, "Aim for 10–60 characters so it isn't cut off in results.");
  else add("title", "pass", `"${title}" (${len(title)} characters).`);

  // description
  const description = meta(doc, "name", "description");
  if (!description) add("description", "fail", "No meta description.", 'Add <meta name="description"> with a 50–160 character summary.');
  else if (len(description) < 50 || len(description) > 160) add("description", "warn", `${len(description)} characters.`, "Aim for 50–160 characters: the snippet engines show and quote.");
  else add("description", "pass", `${len(description)} characters.`);

  // h1
  const h1s = doc.querySelectorAll("h1").length;
  if (h1s === 1) add("h1", "pass", "Exactly one <h1>.");
  else add("h1", "fail", h1s ? `${h1s} <h1> elements.` : "No <h1>.", "Use exactly one <h1> for the page's main subject.");

  // headings
  const levels = [...doc.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((h) => Number(h.tagName[1]));
  let skip: string | null = null;
  for (let i = 1; i < levels.length && !skip; i++) if (levels[i] > levels[i - 1] + 1) skip = `h${levels[i - 1]} → h${levels[i]}`;
  if (skip) add("headings", "warn", `Skips a level: ${skip}.`, "Step down one level at a time so the outline reads as a tree.");
  else add("headings", "pass", levels.length ? `${levels.length} headings, none skipped.` : "No headings to order.");

  // canonical
  const canonical = doc.querySelector('link[rel~="canonical" i]')?.getAttribute("href")?.trim() ?? "";
  if (/^https?:\/\/[^\s/]+/i.test(canonical)) add("canonical", "pass", canonical);
  else add("canonical", "fail", canonical ? `"${canonical}" isn't an absolute http(s) URL.` : 'No <link rel="canonical">.', "Point the canonical at the page's full https:// address.");

  // robots
  const robots = `${meta(doc, "name", "robots")} ${meta(doc, "name", "googlebot")}`.toLowerCase();
  if (/\bnoindex\b/.test(robots)) add("robots", "warn", "This page asks not to be indexed.", "Remove noindex if you want it found.");
  else add("robots", "pass", "No noindex.");

  // lang
  const lang = doc.documentElement?.getAttribute("lang")?.trim();
  if (lang) add("lang", "pass", `lang="${lang}".`);
  else add("lang", "warn", "No lang on <html>.", 'Add lang (e.g. <html lang="en">) so engines know the language.');

  // open graph
  const missingOg = ["og:title", "og:description", "og:image"].filter((k) => !meta(doc, "property", k));
  if (missingOg.length) add("open-graph", "warn", `Missing ${missingOg.join(", ")}.`, "Add them so shared links show a title, summary and image.");
  else add("open-graph", "pass", "og:title, og:description and og:image are set.");

  // json-ld
  const blocks = [...doc.querySelectorAll('script[type="application/ld+json" i]')];
  const found: string[] = [];
  const broken: number[] = [];
  blocks.forEach((b, i) => {
    try {
      found.push(...types(JSON.parse(b.textContent ?? "")));
    } catch {
      broken.push(i + 1);
    }
  });
  const uniqueTypes = [...new Set(found)];
  if (!blocks.length) add("json-ld", "fail", "No JSON-LD.", "Add schema.org JSON-LD (Person, Organization, Article…) so engines know what the page is about.");
  else if (broken.length) add("json-ld", "fail", `JSON-LD block ${broken.join(", ")} doesn't parse.`, "Fix the JSON: engines skip a block that doesn't parse.");
  else add("json-ld", "pass", uniqueTypes.length ? `Types: ${uniqueTypes.join(", ")}.` : "Parses, but names no @type.");

  // faq
  if (uniqueTypes.some((t) => t === "FAQPage" || t === "HowTo")) add("faq", "pass", "Has FAQPage or HowTo markup.");
  else add("faq", "warn", "No FAQPage or HowTo markup (optional).", "Answer engines quote FAQ and HowTo markup.");

  // alt
  const imgs = [...doc.querySelectorAll("img")];
  const missingAlt = imgs.filter((img) => !(img.getAttribute("alt") ?? "").trim()).length;
  if (!imgs.length) add("alt", "pass", "No images.");
  else if ((imgs.length - missingAlt) / imgs.length >= 0.9) add("alt", "pass", `${imgs.length - missingAlt} of ${imgs.length} images have alt text.`);
  else add("alt", "fail", `${missingAlt} of ${imgs.length} images have no alt text.`, "Describe each meaningful image in alt; use alt=\"\" only for decoration.");

  // content
  const root = doc.querySelector("main") ?? doc.body;
  const n = root ? visibleWords(doc, root) : 0;
  if (n >= 300) add("content", "pass", `${n} words${doc.querySelector("main") ? " in <main>" : ""}.`);
  else add("content", "warn", `${n} words${doc.querySelector("main") ? " in <main>" : ""}.`, "Engines quote pages that answer fully; aim for 300+ words of real text.");

  return out;
}
