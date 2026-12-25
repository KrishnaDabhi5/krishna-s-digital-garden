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
