import { FAQ } from "@/content/faq";
import { SERVICES } from "@/content/home";
import { getLocalPosts, postHeadings } from "@/content/posts";
import { profile } from "@/content/profile";
import { projectMeta, projects } from "@/content/projects";
import type { Passage } from "./types";

const POST_SECTION_CHARS = 900;

/** Markdown to plain sentences: no code, maths, images, link targets or emphasis marks. */
function plainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^#+\s.*$/gm, " ")
    .replace(/^\s*(?:[-*+]|\d+\.)\s+(.*?)\s*$/gm, (_, item: string) => (/[.!?:;]$/.test(item) ? item : `${item}.`))
    .replace(/[*_`~>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** At most `max` characters, cut after the last full sentence that fits (or at a word). */
function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return end > max / 3 ? cut.slice(0, end + 1) : cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

/** Split a post into its ## sections: [heading, body]. Text before the first heading is skipped. */
function sections(markdown: string): { heading: string; body: string }[] {
  const out: { heading: string; body: string }[] = [];
  let current: { heading: string; lines: string[] } | null = null;
  for (const line of markdown.replace(/\r\n/g, "\n").split("\n")) {
    if (line.startsWith("## ")) {
      if (current) out.push({ heading: current.heading, body: current.lines.join("\n") });
      current = { heading: line.slice(3).trim(), lines: [] };
    } else if (current) current.lines.push(line);
  }
  if (current) out.push({ heading: current.heading, body: current.lines.join("\n") });
  return out;
}

const sentence = (s: string) => (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);
/** Sentences for the non-empty parts only, so a missing part never leaves a stray ". ". */
const sentences = (...parts: string[]) => parts.filter((x) => x.trim()).map(sentence);

/**
 * Everything Ask Krishna can quote: the FAQ, the profile, every project, every local post section and the services.
 * Titles and headings live in `source` (which the engine also searches), never in `text`, so they are never quoted back.
 */
export function buildPassages(): Passage[] {
  const out: Passage[] = [];

  for (const f of FAQ) {
    out.push({
      id: `faq:${f.id}`,
      kind: "faq",
      source: f.a[0].source.label,
      href: f.a[0].source.href,
      text: [f.q, ...f.also, ...f.a.map((s) => s.text)].map(sentence).join(" "),
      sentences: f.a,
      questions: [f.q, ...f.also],
    });
  }

  profile.bio.forEach((text, i) => out.push({ id: `profile:bio:${i}`, kind: "profile", source: "About", href: "/about", text }));
  profile.experience.forEach((e, i) =>
    out.push({
      id: `profile:experience:${i}`,
      kind: "profile",
      source: `About · ${e.role}, ${e.org}`,
      href: "/about#experience",
      text: [`${e.role} at ${e.org}, ${e.place}.`, ...e.points.map(sentence)].join(" "),
    }),
  );
  profile.education.forEach((e, i) =>
    out.push({
      id: `profile:education:${i}`,
      kind: "profile",
      source: "About · Education",
      href: "/about#experience",
      text: `${e.degree} at ${e.school}, ${e.start}–${e.end}${e.grade ? `, ${e.grade}` : ""}.`,
    }),
  );
  profile.skills.forEach((g, i) =>
    out.push({ id: `profile:skills:${i}`, kind: "profile", source: `About · Skills · ${g.group}`, href: "/about#skills-title", text: `${g.group}: ${g.items.join(", ")}.` }),
  );
  out.push({
    id: "profile:certifications",
    kind: "profile",
    source: "About · Certifications",
    href: "/about#certs-title",
    text: `Certifications: ${profile.certifications.join(", ")}.`,
  });

  for (const p of projects) {
    const href = p.status === "full" ? `/work/${p.slug}` : `/work#${p.slug}`;
    const head = sentences(p.summary, projectMeta(p));
    if (p.stack.length) head.push(`Stack: ${p.stack.join(", ")}.`);
    out.push({ id: `project:${p.slug}`, kind: "project", source: p.title, href, text: head.join(" ") });
    if (p.status === "full" && p.body) {
      const parts = [
        ["problem", "Problem", p.body.problem],
        ["built", "What I built", p.body.built],
        ["result", "Result", p.body.result],
      ] as const;
      for (const [key, label, text] of parts) {
        out.push({ id: `project:${p.slug}:${key}`, kind: "project", source: `${p.title} · ${label}`, href, text });
      }
    }
  }

  for (const post of getLocalPosts()) {
    const ids = postHeadings(post.content);
    sections(post.content).forEach((s, i) => {
      const body = clip(plainText(s.body), POST_SECTION_CHARS);
      if (!body) return;
      out.push({
        id: `post:${post.slug}:${ids[i].id}`,
        kind: "post",
        source: `${post.title} · ${s.heading}`,
        href: `/writing/${post.slug}#${ids[i].id}`,
        text: body,
      });
    });
  }

  SERVICES.forEach((s, i) =>
    out.push({ id: `service:${i}`, kind: "service", source: `What I do · ${s.title}`, href: s.href, text: s.blurb }),
  );

  return out;
}
