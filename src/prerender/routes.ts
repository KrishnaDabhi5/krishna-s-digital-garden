import { getLocalPosts } from "@/content/posts";
import { projects } from "@/content/projects";

const STATIC_ROUTES = ["/", "/services", "/work", "/lab", "/writing", "/about", "/contact"];

/** Every URL that gets its own HTML file. Brief projects and Medium posts have no page here. */
export function getPrerenderRoutes(): string[] {
  return [
    ...STATIC_ROUTES,
    ...projects.filter((p) => p.status === "full").map((p) => `/work/${p.slug}`),
    ...getLocalPosts().map((p) => `/writing/${p.slug}`),
  ];
}

let prerendered: Set<string> | undefined;

/**
 * True when this path has its own prerendered HTML file. Any other path is served 404.html (built for a placeholder
 * path), so nothing that depends on the real path may differ in its first render.
 */
export function isPrerenderedPath(pathname: string): boolean {
  prerendered ??= new Set(getPrerenderRoutes());
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    /* keep the raw path */
  }
  path = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return prerendered.has(path);
}
