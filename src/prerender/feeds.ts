import { getLocalPosts, postDescription } from "@/content/posts";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

const absolute = (path: string) => `${site.url}${path}`;

/** Escapes text for XML element content and attributes. */
const xml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export function buildSitemap(routes: string[], lastmod: string): string {
  const urls = routes
    .map((route) => `  <url>\n    <loc>${xml(absolute(route))}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Every crawler, AI crawlers included, may read the whole site. */
export function buildRobots(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${absolute("/sitemap.xml")}\n`;
}

/** A plain-text summary for AI crawlers (llmstxt.org). No email or phone number. */
export function buildLlmsTxt(): string {
  const pages = [
    ["Work", "/work", "client work, Sparkbeta Tech projects and personal projects."],
    ["About", "/about", "experience, skills, certifications and résumé."],
    ["Writing", "/writing", "notes on AI, data engineering, automation and freelancing."],
    ["Contact", "/contact", "how to hire Krishna for a remote role, a contract or a freelance project."],
  ];
  const work = projects
    .filter((p) => p.status === "full")
    .sort((a, b) => a.order - b.order)
    .map((p) => `- [${p.title}](${absolute(`/work/${p.slug}`)}): ${p.summary}`);
  return [
    `# ${site.name}`,
    "",
    "> AI engineer in Surat, India (IST): LLM apps, RAG chatbots, agents, workflow automation and AI search visibility (SEO, AEO, GEO). Open to remote roles, freelance projects and contract work.",
    "",
    "## Pages",
    "",
    ...pages.map(([label, path, note]) => `- [${label}](${absolute(path)}): ${note}`),
    "",
    "## Selected work",
    "",
    ...work,
    "",
  ].join("\n");
}

/** RSS 2.0 for the posts that live on this site. */
export function buildRss(): string {
  const items = getLocalPosts()
    .map((post) => {
      const url = absolute(`/writing/${post.slug}`);
      const categories = post.tags.map((tag) => `      <category>${xml(tag)}</category>`).join("\n");
      return [
        "    <item>",
        `      <title>${xml(post.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>`,
        `      <description>${xml(postDescription(post))}</description>`,
        ...(categories ? [categories] : []),
        "    </item>",
      ].join("\n");
    })
    .join("\n");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${xml(`${site.name} · Writing`)}</title>`,
    `    <link>${absolute("/writing")}</link>`,
    "    <description>Notes and articles by Krishna Dabhi on AI, data engineering, automation and freelancing.</description>",
    "    <language>en</language>",
    `    <atom:link href="${absolute("/rss.xml")}" rel="self" type="application/rss+xml"/>`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

/**
 * Head for spa.html, the fallback for old /posts/:id links Vercel has no 301 for. It must not pass
 * for Home: no canonical, no share tags. The noindex carries data-rh so Helmet removes it once the
 * browser has redirected to the post; without JavaScript the visitor is sent to the Writing page.
 */
export function buildSpaHead(): string {
  return [
    `<title>${site.name}</title>`,
    `<meta name="robots" content="noindex" data-rh="true">`,
    `<noscript><meta http-equiv="refresh" content="0; url=/writing"></noscript>`,
  ].join("");
}
