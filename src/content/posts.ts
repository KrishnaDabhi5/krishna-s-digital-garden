import { slugify } from "@/lib/slug";
import { parseFrontmatter } from "./frontmatter";
import postStats from "./generated/post-stats.json";

export interface Post {
  /** The old /posts/:id value: the full title for local posts, "medium-…" for Medium posts. */
  id: string;
  title: string;
  date: string;
  tags: string[];
  excerpt?: string;
  externalUrl?: string;
  content: string;
  featured?: boolean;
}

/** Local posts live as Markdown files in ./posts, with `key: <JSON>` frontmatter. */
const files = import.meta.glob("./posts/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

const localPosts: Post[] = Object.entries(files).map(([file, raw]) => {
  const { data, body } = parseFrontmatter(raw);
  const need = (key: string) => {
    if (data[key] === undefined) throw new Error(`${file} has no "${key}" in its frontmatter`);
    return data[key];
  };
  return {
    id: String(need("legacyId")),
    title: String(need("title")),
    date: String(need("date")),
    tags: need("tags") as string[],
    excerpt: data.excerpt as string | undefined,
    featured: data.featured === true ? true : undefined,
    content: body,
  };
});

const mediumPosts: Post[] = [
  {
    id: "medium-a531a0a766ac",
    title: "Deep Learning Architectures Explained: CNN, RNN, Transformers",
    date: "2026-01-09",
    excerpt: "A simple, practical explanation of CNNs, RNNs, and Transformers — what they are, how they work, and where to use them.",
    tags: ["Medium", "Deep Learning", "Architecture", "cnn", "rnn", "transformers"],
    externalUrl: "https://medium.com/@krishnadabhi59/deep-learning-architectures-explained-cnn-rnn-transformers-a531a0a766ac",
    content: "",
  },
  {
    id: "medium-da66f2ceb24c",
    title: "Top 10 AI Tools Every Beginner Should Use (With Real Use-Cases)",
    date: "2025-11-18",
    excerpt: "A curated list of 10 AI tools beginners can use in 2025 to learn faster, build faster, and execute faster — with real use-cases.",
    tags: ["Medium", "AI", "ai-tools"],
    externalUrl: "https://medium.com/@krishnadabhi59/top-10-ai-tools-every-beginner-should-use-with-real-use-cases-da66f2ceb24c",
    content: "",
  },
  {
    id: "medium-2348217d381d",
    title: "The Inner Workings of Python — What Really Happens When You Run Your Code",
    date: "2025-11-06",
    excerpt: "A behind-the-scenes look at how Python executes your code — from .py to bytecode, and the role of the Python Virtual Machine.",
    tags: ["Medium", "python"],
    externalUrl: "https://medium.com/@krishnadabhi59/the-inner-workings-of-python-what-really-happens-when-you-run-your-code-2348217d381d",
    content: "",
  },
  {
    id: "medium-fa7392dc0dcd",
    title: "How I Stopped Drowning in “Little Tasks” (Thanks to viaSocket)",
    date: "2025-09-13",
    excerpt: "A practical story about automating repetitive glue-work between apps using viaSocket — and getting back calm focus.",
    tags: ["Medium", "automation", "workflow-automation", "automationssystem"],
    externalUrl: "https://medium.com/@krishnadabhi59/how-i-stopped-drowning-in-little-tasks-thanks-to-viasocket-fa7392dc0dcd",
    content: "",
  },
  {
    id: "medium-a544419b36f9",
    title: "Let’s talk about NLP",
    date: "2025-08-05",
    excerpt: "An introduction to Natural Language Processing (NLP), common applications, tasks, and approaches — in simple terms.",
    tags: ["Medium", "AI", "nlp"],
    externalUrl: "https://medium.com/@krishnadabhi59/lets-talk-about-nlp-a544419b36f9",
    content: "",
  },
];

export const allTags = ["All", "Medium", "AI", "ML", "Model Review", "Deep Learning", "Architecture"];

export const posts: Post[] = [...localPosts, ...mediumPosts];

/** readingMinutes at 220 words a minute; tokens are o200k counts from `npm run tokens` (null for Medium posts). */
export type SitePost = Post & { slug: string; isExternal: boolean; readingMinutes: number; tokens: number | null };

const stats = postStats.posts as Record<string, { tokens: number; words: number }>;

const sitePosts: SitePost[] = posts
  .map((p) => {
    const slug = slugify(p.title);
    const isExternal = Boolean(p.externalUrl);
    const s = isExternal ? undefined : stats[slug];
    if (!isExternal && !s) throw new Error(`No token count for "${slug}": run npm run tokens`);
    return { ...p, slug, isExternal, readingMinutes: s ? Math.max(1, Math.ceil(s.words / 220)) : 0, tokens: s ? s.tokens : null };
  })
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

const seen = new Set<string>();
for (const p of sitePosts) {
  if (seen.has(p.slug)) throw new Error(`Two posts share the slug "${p.slug}"`);
  seen.add(p.slug);
}

/** All posts, newest first. Medium posts are included and marked isExternal. */
export function getPosts(): SitePost[] {
  return sitePosts;
}

/** The post the Writing page leads with: the first local post flagged featured, else the newest local post. */
export function featuredPost(list: SitePost[] = sitePosts): SitePost {
  const local = list.filter((p) => !p.isExternal);
  return local.find((p) => p.featured) ?? local[0];
}

/** Posts that live on this site. */
export function getLocalPosts(): SitePost[] {
  return sitePosts.filter((p) => !p.isExternal);
}

/** A local post by slug. Medium posts have no page here. */
export function getPost(slug: string): SitePost | undefined {
  return sitePosts.find((p) => !p.isExternal && p.slug === slug);
}

export type LegacyTarget = { kind: "local"; slug: string } | { kind: "external"; url: string };

/** Every "## " heading of a post, with the id its <h2> gets; repeats are numbered "-2", "-3". */
export function postHeadings(markdown: string): { id: string; text: string }[] {
  const used = new Map<string, number>();
  return markdown
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => line.startsWith("## "))
    .map((line) => {
      const text = line.slice(3).trim();
      const base = slugify(text) || "section";
      const n = (used.get(base) ?? 0) + 1;
      used.set(base, n);
      return { id: n === 1 ? base : `${base}-${n}`, text };
    });
}

/** The local posts either side of this one, newest first (ties broken by title). */
export function adjacentPosts(slug: string): { newer: SitePost | null; older: SitePost | null } {
  const list = [...getLocalPosts()].sort((a, b) => (a.date !== b.date ? (a.date < b.date ? 1 : -1) : a.title.localeCompare(b.title)));
  const i = list.findIndex((p) => p.slug === slug);
  if (i === -1) return { newer: null, older: null };
  return { newer: list[i - 1] ?? null, older: list[i + 1] ?? null };
}

/** Where an old /posts/:id link should go now. Old ids are full titles or "medium-…". */
export function legacyPostTarget(oldId: string): LegacyTarget | null {
  const p = sitePosts.find((x) => x.id === oldId);
  if (!p) return null;
  return p.externalUrl ? { kind: "external", url: p.externalUrl } : { kind: "local", slug: p.slug };
}

/** Meta description for a post: its excerpt, or its opening text without markdown, cut at a word. */
export function postDescription(post: SitePost, max = 155): string {
  if (post.excerpt) return post.excerpt;
  const text = post.content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:]+$/, "") + "…";
}
