import { z } from "zod";

const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "use YYYY-MM");
const year = z.string().regex(/^\d{4}$/, "use YYYY");
const text = z.string().trim().min(1);

export const ProofStatSchema = z.object({
  prefix: z.string().optional(),
  value: z.number().nonnegative(),
  suffix: z.string(),
  label: text,
  source: text,
  href: z.string().startsWith("/").optional(),
});

export const ExperienceSchema = z.object({
  role: text,
  org: text,
  place: text,
  start: yearMonth,
  end: yearMonth.nullable(),
  points: z.array(text).min(1),
});

export const EducationSchema = z.object({
  degree: text,
  school: text,
  start: year,
  end: year,
  grade: text,
});

export const ProfileSchema = z.object({
  title: text,
  tagline: text,
  location: text,
  timezone: text,
  availability: z.object({
    eyebrow: text,
    summary: text,
    open: z.array(text).min(1),
  }),
  bio: z.array(text).min(1),
  experience: z.array(ExperienceSchema).min(1),
  education: z.array(EducationSchema).min(1),
  skills: z.array(z.object({ group: text, items: z.array(text).min(1) })).min(1),
  certifications: z.array(text),
  languages: z.array(z.object({ name: text, level: text })),
  proof: z.array(ProofStatSchema).min(1),
});

export type ProofStat = z.infer<typeof ProofStatSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Profile = z.infer<typeof ProfileSchema>;

export const AreaSchema = z.enum([
  "rag-chatbots",
  "automation",
  "search-visibility",
  "vision-generative",
  "data-analytics",
  "llm-apps",
]);
export const KindSchema = z.enum(["client", "sparkbeta", "personal"]);

/** Words that mean a case study isn't finished. A full project containing one fails the build. */
export const PLACEHOLDER = /\b(TODO|TBD|lorem|placeholder)\b/i;

/** A small architecture diagram: boxes on a grid (col, row) joined by arrows. */
export const DiagramSchema = z
  .object({
    nodes: z.array(z.object({ id: z.string().min(1), label: text, col: z.number().int().min(0), row: z.number().int().min(0) })).min(2),
    edges: z.array(z.object({ from: z.string(), to: z.string() })),
  })
  .superRefine((d, ctx) => {
    const ids = new Set(d.nodes.map((n) => n.id));
    if (ids.size !== d.nodes.length) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nodes"], message: "node ids must be unique" });
    const cells = new Set(d.nodes.map((n) => `${n.col},${n.row}`));
    if (cells.size !== d.nodes.length) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["nodes"], message: "two nodes share a cell" });
    d.edges.forEach((e, i) => {
      if (!ids.has(e.from) || !ids.has(e.to)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["edges", i], message: `edge ${e.from} → ${e.to} names a missing node` });
    });
  });
export type Diagram = z.infer<typeof DiagramSchema>;

export const ProjectSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "kebab-case"),
    title: text,
    kind: KindSchema,
    context: text.optional(),
    client: z
      .object({
        name: text.optional(),
        url: z.string().url().optional(),
        shown: z.boolean(),
        descriptor: text,
      })
      .optional(),
    role: text.optional(),
    period: text.optional(),
    areas: z.array(AreaSchema).min(1),
    tags: z.array(text),
    summary: z.string().trim().min(20),
    status: z.enum(["full", "brief"]),
    featured: z.boolean(),
    order: z.number().int(),
    metrics: z.array(z.object({ value: text, label: text, source: text })),
    stack: z.array(text),
    links: z.object({
      live: z.string().url().optional(),
      demo: z.string().url().optional(),
      /** A recording, never labelled as something to try. */
      video: z.string().url().optional(),
      repo: z.string().url().optional(),
    }),
    body: z.object({ problem: text, built: text, result: text }).optional(),
    diagram: DiagramSchema.optional(),
  })
  .superRefine((p, ctx) => {
    if (p.status === "full" && !p.body) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["body"], message: "a full case study needs a body" });
    }
    if (p.status === "brief" && p.body) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["body"], message: "a brief project has no case study" });
    }
    if (p.status === "full" && PLACEHOLDER.test(JSON.stringify(p))) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["status"], message: "placeholder text in a published case study" });
    }
    if (p.client && !p.client.shown && p.client.name) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["client", "name"], message: "a hidden client must not carry a name" });
    }
  });

export type Area = z.infer<typeof AreaSchema>;
export type Kind = z.infer<typeof KindSchema>;
export type Project = z.infer<typeof ProjectSchema>;
