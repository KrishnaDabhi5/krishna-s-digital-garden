import { getLocalPosts } from "@/content/posts";
import { projects } from "@/content/projects";
import { getPrerenderRoutes } from "@/prerender/routes";

export type KnownPage = { path: string; title: string };

const STATIC_TITLES: Record<string, string> = {
  "/": "Home",
  "/work": "Work",
  "/lab": "Lab",
  "/writing": "Writing",
  "/about": "About",
  "/contact": "Contact",
};

/** Every page that has its own HTML file, with the title a visitor would recognise. */
export function knownPages(): KnownPage[] {
  const titles = new Map<string, string>(Object.entries(STATIC_TITLES));
  for (const p of projects) titles.set(`/work/${p.slug}`, p.title);
  for (const p of getLocalPosts()) titles.set(`/writing/${p.slug}`, p.title);
  return getPrerenderRoutes().map((path) => ({ path, title: titles.get(path) ?? path }));
}

const segments = (path: string) => path.toLowerCase().split("/").filter(Boolean);
const normalise = (path: string) => "/" + segments(path).join("/");

function trigrams(word: string): Set<string> {
  const padded = ` ${word} `;
  const out = new Set<string>();
  for (let i = 0; i + 3 <= padded.length; i++) out.add(padded.slice(i, i + 3));
  return out;
}

function dice(a: string, b: string): number {
  const x = trigrams(a);
  const y = trigrams(b);
  let shared = 0;
  for (const t of x) if (y.has(t)) shared++;
  return (2 * shared) / (x.size + y.size);
}

/**
 * The n real pages most like the requested path: trigram Dice similarity of the last segments, plus 0.25 when the
 * first segments match. Highest first, ties by path; never the requested path itself.
 */
export function closestPages(path: string, n = 3): KnownPage[] {
  const asked = segments(path);
  const askedLast = asked.at(-1) ?? "home";
  const self = normalise(path);
  return knownPages()
    .filter((page) => page.path !== self)
    .map((page) => {
      const parts = segments(page.path);
      const score = dice(askedLast, parts.at(-1) ?? "home") + (asked[0] && asked[0] === parts[0] ? 0.25 : 0);
      return { page, score };
    })
    .sort((a, b) => b.score - a.score || (a.page.path < b.page.path ? -1 : 1))
    .slice(0, n)
    .map(({ page }) => page);
}

/** The path as readable pieces: segments, then split on "-", "_" and ".". */
export function pathPieces(path: string): string[] {
  return path
    .split("/")
    .flatMap((segment) => segment.split(/[-_.]/))
    .filter(Boolean);
}
