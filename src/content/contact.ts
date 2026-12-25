import { site } from "./site";

export type Intent = "role" | "contract" | "project" | "other";

export const INTENTS: { id: Intent; label: string; blurb: string }[] = [
  { id: "role", label: "Full-time remote role", blurb: "You're hiring for an AI engineer position." },
  { id: "contract", label: "Contract role", blurb: "A fixed-term engagement with your team." },
  { id: "project", label: "Freelance project", blurb: "You have something specific to build." },
  { id: "other", label: "Something else", blurb: "A question, a collaboration or a hello." },
];

export const TIMELINES = ["As soon as possible", "Within a month", "In 1–3 months", "Just exploring"];
export const BUDGETS = ["Under $1k", "$1k–$5k", "$5k–$15k", "$15k+", "Not sure yet"];

export type ContactValues = {
  name: string;
  email: string;
  company: string;
  message: string;
  what?: string;
  timeline?: string;
  budget?: string;
  roleTitle?: string;
  jobUrl?: string;
  /** The spam trap: people never see it, so anything in it came from a bot. */
  website: string;
};

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

/** Labels for the mailto body and the form, in the order fields appear. */
export const FIELD_LABELS: Record<Exclude<keyof ContactValues, "website">, string> = {
  name: "Name",
  email: "Email",
  company: "Company",
  roleTitle: "Role title",
  jobUrl: "Job description",
  what: "What should it do",
  timeline: "Timeline",
  budget: "Budget",
  message: "Message",
};

export const isProject = (intent: Intent) => intent === "project";
export const isRole = (intent: Intent) => intent === "role" || intent === "contract";

export function intentFromSearch(search: string): Intent | null {
  const value = new URLSearchParams(search).get("intent");
  return INTENTS.some((i) => i.id === value) ? (value as Intent) : null;
}

const filled = (v?: string) => Boolean(v && v.trim());
const isUrl = (v: string) => {
  try {
    return ["http:", "https:"].includes(new URL(v).protocol);
  } catch {
    return false;
  }
};

/** Field → message for everything missing or malformed; empty when the form can be sent. */
export function validateContact(intent: Intent, v: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (!filled(v.name)) errors.name = "Please add your name.";
  if (!filled(v.email)) errors.email = "Please add an email I can reply to.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = "That email doesn't look right.";
  if (isProject(intent)) {
    if (!filled(v.what)) errors.what = "Please say what it should do.";
    if (!filled(v.timeline)) errors.timeline = "Please pick a timeline.";
  }
  if (isRole(intent)) {
    if (!filled(v.roleTitle)) errors.roleTitle = "Please add the role title.";
    if (filled(v.jobUrl) && !isUrl(v.jobUrl!.trim())) errors.jobUrl = "That link doesn't look right.";
  }
  if (!filled(v.message)) errors.message = "Please add a short message.";
  return errors;
}

const intentLabel = (intent: Intent) => INTENTS.find((i) => i.id === intent)!.label;

/** The fields this intent asks for, filled ones only, as [label, value], message last. */
function lines(intent: Intent, v: ContactValues): [string, string][] {
  const keys = (Object.keys(FIELD_LABELS) as (keyof typeof FIELD_LABELS)[]).filter((k) => {
    if (k === "what" || k === "timeline" || k === "budget") return isProject(intent);
    if (k === "roleTitle" || k === "jobUrl") return isRole(intent);
    return true;
  });
  return keys.filter((k) => filled(v[k])).map((k) => [FIELD_LABELS[k], v[k]!.trim()]);
}

/** A mailto link with the intent and name in the subject and every filled field in the body. */
export function buildMailto(intent: Intent, v: ContactValues, to = site.email): string {
  const subject = `${intentLabel(intent)} — ${v.name.trim()}`;
  const body = lines(intent, v)
    .map(([label, value]) => (label === "Message" ? `\n${value}` : `${label}: ${value}`))
    .join("\n");
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body: string }) => Promise<{ ok: boolean }>;

/**
 * Sends the message through the form service when its endpoint and key are configured, else asks for the mailto
 * fallback. A filled spam trap sends nothing and reports "spam".
 */
export async function submitContact(
  intent: Intent,
  v: ContactValues,
  config: { endpoint?: string; key?: string },
  fetchImpl: FetchLike = fetch as unknown as FetchLike,
): Promise<"sent" | "mailto" | "spam" | "error"> {
  if (filled(v.website)) return "spam";
  if (!config.endpoint || !config.key) return "mailto";
  const fields = Object.fromEntries(lines(intent, v).map(([label, value]) => [label, value]));
  try {
    const response = await fetchImpl(config.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: config.key,
        subject: `${intentLabel(intent)} — ${v.name.trim()}`,
        from_name: v.name.trim(),
        email: v.email.trim(),
        intent,
        ...fields,
      }),
    });
    return response.ok ? "sent" : "error";
  } catch {
    return "error";
  }
}
