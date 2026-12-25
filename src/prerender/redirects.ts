import { getPosts, legacyPostTarget } from "@/content/posts";

export type Redirect = { source: string; destination: string; statusCode: 301 };

export const STATIC_REDIRECTS: Redirect[] = [
  { source: "/projects", destination: "/work", statusCode: 301 },
  { source: "/posts", destination: "/writing", statusCode: 301 },
  // The same two with a trailing slash, which Vercel otherwise serves as a 404.
  { source: "/projects/", destination: "/work", statusCode: 301 },
  { source: "/posts/", destination: "/writing", statusCode: 301 },
  // Renamed Dec 2026: the old title said "Three Years"; Krishna has freelanced since June 2025.
  {
    source: "/writing/my-freelance-journey-what-three-years-of-working-with-international-clients-taught-me",
    destination: "/writing/my-freelance-journey-what-working-with-international-clients-taught-me",
    statusCode: 301,
  },
];

/** Vercel reads `source` as a path pattern: backslash-escape the characters that mean something there. */
const escapeSource = (path: string) => path.replace(/[\\:*?+(){}]/g, "\\$&");

/** The literal path a source matches, for tests and the local server. */
export const unescapeSource = (source: string) => source.replace(/\\(.)/g, "$1");

/**
 * Real 301s for every old /posts/:id link. Old ids are full titles with spaces and colons, and a
 * shared link may carry them raw, encodeURI-style (%20) or encodeURIComponent-style (%20 and %3A),
 * so each id gets one entry per spelling.
 */
export function legacyRedirects(): Redirect[] {
  const out: Redirect[] = [];
  for (const { id } of getPosts()) {
    const target = legacyPostTarget(id);
    if (!target) continue;
    const destination = target.kind === "local" ? `/writing/${target.slug}` : target.url;
    for (const spelled of new Set([id, encodeURI(id), encodeURIComponent(id)])) {
      out.push({ source: escapeSource(`/posts/${spelled}`), destination, statusCode: 301 });
    }
  }
  return out;
}
