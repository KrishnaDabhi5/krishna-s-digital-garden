/**
 * What Krishna sells and how: the copy for Home and /services.
 * Every number here comes from the résumé (see profile.ts); nothing is invented.
 */

export type Service = { id: string; title: string; body: string; proof: string; href: string };
export type Step = { id: string; label: string; title: string; body: string; free?: boolean };
export type Question = { q: string; a: string };
export type Testimonial = { quote: string; name: string; role: string; company: string };
export type Pain = { value: string; label: string };

/** Short outcomes for the scrolling strip under the hero. */
export const OUTCOMES = [
  "Leads answered in seconds",
  "Reports that build themselves",
  "A CRM that updates itself",
  "Found on Google and in ChatGPT",
  "Support that never sleeps",
];

/** Section 01: what manual work costs. Values from the résumé. */
export const PAINS: Pain[] = [
  { value: "20–40 h", label: "of manual work I've taken off clients' plates, every week" },
  { value: "up to 60%", label: "less support work with a chatbot that knows the business" },
  { value: "24/7", label: "replies to leads and customers, even late on a Sunday" },
  { value: "10+", label: "AI and automation solutions delivered for clients in the US, Canada and Europe" },
];

export const SERVICES: Service[] = [
  {
    id: "automation",
    title: "Workflows that run themselves",
    body: "Leads into your CRM, invoices into your books, reports into your inbox. I connect the tools you already use with n8n, Zapier and Python.",
    proof: "20–40 hours a week saved for SaaS and e-commerce clients",
    href: "/work?area=automation",
  },
  {
    id: "assistants",
    title: "An assistant that knows your business",
    body: "A chatbot that answers from your own documents, listings and FAQs, for customers and for your team, and says so when it doesn't know.",
    proof: "up to 60% less support work for freelance clients",
    href: "/work?area=rag-chatbots",
  },
  {
    id: "search",
    title: "Found on Google and in AI answers",
    body: "SEO, AEO and GEO: a site that search engines and ChatGPT-style answer engines can read, trust and quote when your buyers ask.",
    proof: "Strategic Layer's new site, built to be cited",
    href: "/work/strategic-layer-ai-search",
  },
  {
    id: "custom",
    title: "Custom AI apps and agents",
    body: "When off-the-shelf tools don't fit: an LLM app or agent built around how your business actually works.",
    proof: "a fund-data chatbot built in 24 hours for PropertyLoop's hiring task",
    href: "/work/propertyloop-fund-data-chatbot",
  },
];

export const STEPS: Step[] = [
  {
    id: "audit",
    label: "Step 1",
    title: "Free AI audit",
    body: "30 minutes on your most repetitive work. Within 48 hours you get a one-page plan: three things AI can take off your plate, the hours saved, and what it would cost.",
    free: true,
  },
  {
    id: "consulting",
    label: "Step 2 · consulting",
    title: "AI strategy sprint",
    body: "One to two weeks mapping your workflows into a roadmap: what to automate first, which tools, the expected return, and a session to get your team on board.",
  },
  {
    id: "build",
    label: "Step 3",
    title: "Build",
    body: "I build the top item on the roadmap at a fixed price and scope, then hand it over with a screen recording so your team can run it.",
  },
  {
    id: "partner",
    label: "Step 4",
    title: "AI partner",
    body: "Monthly: new automations, monitoring and improvements. An AI engineer on call, without hiring one.",
  },
];

/** What owners worry about before booking. Krishna reads these before launch. */
export const QUESTIONS: Question[] = [
  {
    q: "Do I need a tech team?",
    a: "No. I work with the tools you already use, build the automation or assistant, and hand it over with a recording so anyone on your team can run it.",
  },
  {
    q: "What does it cost?",
    a: "The audit is free. After it, every sprint or build gets a fixed price and a fixed scope, agreed before any work starts, so there are no surprise bills.",
  },
  {
    q: "What if AI isn't a fit for my business?",
    a: "Then the audit tells you so. You keep the written plan either way, and I'd rather say no than sell you something that won't pay back.",
  },
  {
    q: "What happens after the handover?",
    a: "Your team runs it from the recording. If you want it to keep improving, the monthly AI partner plan covers new automations, monitoring and fixes.",
  },
  {
    q: "You're in India. Does that work for my time zone?",
    a: "Yes. I'm in Surat (IST) and I've delivered for clients in the US, Canada and Europe, with calls in your working hours.",
  },
];

/** Real client quotes only. The section stays hidden while this list is empty. */
export const TESTIMONIALS: Testimonial[] = [];

/** Hours × hourly cost × 52 weeks, rounded to whole currency units. */
export function yearlyCost(hoursPerWeek: number, costPerHour: number): number {
  return Math.round(Math.max(0, hoursPerWeek) * Math.max(0, costPerHour) * 52);
}
