import { getLocalPosts } from "@/content/posts";
import { projects } from "@/content/projects";

const STATIC_ROUTES = ["/", "/work", "/lab", "/writing", "/about", "/contact"];

/** Every URL that gets its own HTML file. Brief projects and Medium posts have no page here. */
export function getPrerenderRoutes(): string[] {
  return [
    ...STATIC_ROUTES,
    ...projects.filter((p) => p.status === "full").map((p) => `/work/${p.slug}`),
    ...getLocalPosts().map((p) => `/writing/${p.slug}`),
  ];
}
