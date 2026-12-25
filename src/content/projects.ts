import { z } from "zod";
import { DIAGRAMS } from "./diagrams";
import { ProjectSchema, type Area, type Kind, type Project } from "./schema";

export type { Area, Kind, Project };

export const AREA_LABELS: Record<Area, string> = {
  "rag-chatbots": "RAG & chatbots",
  automation: "Automation",
  "search-visibility": "Search visibility",
  "vision-generative": "Vision & generative",
  "data-analytics": "Data & analytics",
  "llm-apps": "LLM apps",
};

export const KIND_LABELS: Record<Kind, string> = {
  client: "Client work",
  sparkbeta: "Sparkbeta Tech",
  personal: "College & personal",
};

const SPARKBETA_ROLE = "Artificial Intelligence Engineer, Sparkbeta Tech";

/**
 * Every project on the site. Facts come only from Krishna, the résumé or the old site;
 * projects without details stay "brief" (no case-study page) until Krishna sends them.
 */
/** Adds each project's diagram from diagrams.ts, by slug; a diagram for an unknown slug fails the build. */
function withDiagrams<T extends { slug: string }>(list: T[]): T[] {
  const unknown = Object.keys(DIAGRAMS).filter((slug) => !list.some((p) => p.slug === slug));
  if (unknown.length) throw new Error(`Diagrams for unknown projects: ${unknown.join(", ")}`);
  return list.map((p) => (DIAGRAMS[p.slug] ? { ...p, diagram: DIAGRAMS[p.slug] } : p));
}

export const projects: Project[] = z
  .array(ProjectSchema)
  .superRefine((list, ctx) => {
    const seen = new Set<string>();
    list.forEach((p, i) => {
      if (seen.has(p.slug)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [i, "slug"], message: `duplicate slug ${p.slug}` });
      seen.add(p.slug);
    });
  })
  .parse(withDiagrams([
    {
      slug: "strategic-layer-ai-search",
      title: "SEO, AEO & GEO for Strategic Layer",
      kind: "client",
      client: { name: "Strategic Layer", url: "https://strategiclayer.com", shown: true, descriptor: "Rick Winde's company" },
      period: "Latest client",
      areas: ["search-visibility"],
      tags: ["SEO", "AEO", "GEO"],
      summary:
        "Search, answer-engine and generative-engine optimisation (SEO, AEO and GEO) for strategiclayer.com, Rick Winde's company website.",
      status: "brief",
      featured: true,
      order: 1,
      metrics: [],
      stack: [],
      links: {},
    },
    {
      slug: "thai-real-estate-chatbots",
      title: "Admin and user chatbots for a Thai real-estate company",
      kind: "sparkbeta",
      client: { shown: false, descriptor: "a real-estate company in Thailand" },
      role: SPARKBETA_ROLE,
      period: "2026",
      areas: ["rag-chatbots"],
      tags: ["Chatbots", "Real estate"],
      summary:
        "Helped build two AI chatbots for a real-estate company in Thailand: one for the company's admins and one for its users.",
      status: "brief",
      featured: true,
      order: 2,
      metrics: [],
      stack: [],
      links: {},
    },
    {
      slug: "propertyloop-fund-data-chatbot",
      title: "Fund-data chatbot for PropertyLoop",
      kind: "personal",
      context: "Take-home task in PropertyLoop's hiring process, January 2026",
      client: { name: "PropertyLoop", url: "https://www.propertyloop.co.uk", shown: true, descriptor: "a UK real-estate company" },
      period: "Jan 2026",
      areas: ["rag-chatbots"],
      tags: ["Chatbot", "pandas", "Gradio"],
      summary:
        'A chatbot that answers questions about fund holdings and trades from two CSV files, and says "Sorry, cannot find the answer" instead of guessing.',
      status: "full",
      featured: true,
      order: 3,
      metrics: [
        { value: "20+", label: "question types handled", source: "submission email, 20 Jan 2026" },
        { value: "24 h", label: "from brief to notebook and demo", source: "email thread, 19–20 Jan 2026" },
      ],
      stack: ["Python", "pandas", "Gradio", "OpenAI (optional)"],
      links: {},
      body: {
        problem:
          "Answer questions about a set of funds using only two files, holdings and trades, and refuse rather than guess when the answer isn't in them.",
        built:
          "A rule-based engine (pandas plus pattern matching) that classifies each question into one of 20+ types and computes the answer from the data, with an optional OpenAI path and a Gradio interface.",
        result:
          'It handled every example question in the brief and returned "Sorry, cannot find the answer" for anything outside the data. All test cases passed, and the notebook and a recorded demo were delivered within 24 hours.',
      },
    },
    {
      slug: "traffic-sign-detection",
      title: "Traffic-sign detection with YOLOv8",
      kind: "personal",
      areas: ["vision-generative"],
      tags: ["YOLOv8", "Computer vision"],
      summary: "Trained YOLOv8 on the GTSRB benchmark (~50,000 images, 43 classes) for real-time traffic-sign detection.",
      status: "full",
      featured: true,
      order: 4,
      metrics: [
        { value: "95%+", label: "mAP on 43 classes", source: "résumé" },
        { value: "30+ FPS", label: "inference speed", source: "résumé" },
      ],
      stack: ["Python", "PyTorch", "OpenCV", "CNN", "NumPy"],
      links: {
        repo: "https://github.com/KrishnaDabhi5/object-detection-of-traffic-sign-",
        demo: "https://object-detection-traffic.streamlit.app/",
      },
      body: {
        problem: "Traffic sign detection is critical for autonomous vehicles and driver assistance systems.",
        built: "Implemented YOLOv8 architecture with CNN feature extraction and transfer learning.",
        result: "95%+ mAP across 43 classes, with inference at over 30 FPS.",
      },
    },
    {
      slug: "ai-trip-planner",
      title: "AI trip planner for a travel agency",
      kind: "client",
      client: { shown: false, descriptor: "a travel agency" },
      areas: ["llm-apps"],
      tags: ["Travel", "AI"],
      summary: "An AI trip-planning tool built for a travel agency.",
      status: "brief",
      featured: false,
      order: 5,
      metrics: [],
      stack: [],
      links: {},
    },
    {
      slug: "growth-automations",
      title: "Blog, lead-generation and outreach automations",
      kind: "sparkbeta",
      role: SPARKBETA_ROLE,
      areas: ["automation"],
      tags: ["Blog", "Lead generation", "Outreach"],
      summary: "Automations at Sparkbeta Tech for blog publishing, lead generation and outreach.",
      status: "brief",
      featured: false,
      order: 6,
      metrics: [],
      stack: [],
      links: {},
    },
    {
      slug: "flutter-face-swap",
      title: "AI face swap in a Flutter app",
      kind: "sparkbeta",
      role: SPARKBETA_ROLE,
      areas: ["vision-generative"],
      tags: ["Flutter", "Face swap"],
      summary: "Integrated an AI face-swap model into a Flutter mobile app.",
      status: "brief",
      featured: false,
      order: 7,
      metrics: [],
      stack: [],
      links: {},
    },
    {
      slug: "review-draft-assistant",
      title: "AI review-draft assistant",
      kind: "personal",
      areas: ["llm-apps"],
      tags: ["NLP", "Text generation"],
      summary: "Drafts a review from a real customer's own input. The customer approves the draft and posts it themselves.",
      status: "full",
      featured: false,
      order: 8,
      metrics: [{ value: "80%+", label: "less time spent writing reviews", source: "old site" }],
      stack: ["Python", "NLP", "FastAPI", "Machine Learning", "scikit-learn"],
      links: {
        repo: "https://github.com/KrishnaDabhi5/review-generator.git",
        demo: "https://review-generator-production-e204.up.railway.app/",
      },
      body: {
        problem: "Many small businesses get few reviews, because writing one takes effort even for happy customers.",
        built:
          "A deployed web tool that turns a customer's own input into a natural, varied draft review for them to check. It runs on my own text-generation model, trained on 10,000+ restaurant reviews, with no LLM APIs.",
        result: "High-quality, non-repetitive review drafts that reduced manual review writing time by over 80%.",
      },
    },
    {
      slug: "music-recommender",
      title: "Hybrid music recommender",
      kind: "personal",
      areas: ["data-analytics"],
      tags: ["Recommender systems"],
      summary: "Created a hybrid recommender using content-based and collaborative filtering to personalize music suggestions.",
      status: "full",
      featured: false,
      order: 9,
      metrics: [{ value: "40%", label: "more relevant than the baseline", source: "old site" }],
      stack: ["Python", "pandas", "scikit-learn"],
      links: {
        repo: "https://github.com/KrishnaDabhi5/music-recommendation-system-",
        demo: "https://8vvuxebonapgrqbjdjd96p.streamlit.app/",
      },
      body: {
        problem: "Users need personalized music recommendations based on their listening habits and preferences.",
        built: "Combined cosine similarity for content-based filtering with user profiling for collaborative recommendations.",
        result: "Improved recommendation relevance by 40% compared to baseline system.",
      },
    },
    {
      slug: "spotify-power-bi-dashboard",
      title: "Spotify analytics dashboard (Power BI)",
      kind: "personal",
      areas: ["data-analytics"],
      tags: ["Power BI", "DAX"],
      summary: "A Power BI and DAX dashboard analysing 10,000+ Spotify tracks for trends and listener behaviour.",
      status: "full",
      featured: false,
      order: 10,
      metrics: [{ value: "10,000+", label: "tracks analysed", source: "résumé" }],
      stack: ["Power BI", "DAX", "Data Visualization"],
      links: {
        repo: "https://github.com/KrishnaDabhi5/Spotify-Dashboard-",
        demo: "https://drive.google.com/file/d/12Ybjga0S62DTmaMy-9RAK_UvhnFvYox6/view",
      },
      body: {
        problem: "Need visual insights into music trends, artist popularity, and listener preferences.",
        built: "Created dynamic dashboards with DAX calculations and time-based analytics.",
        result: "Enabled stakeholders to identify top performers and track trends in real-time.",
      },
    },
    {
      slug: "dsa-instructor-chatbot",
      title: "DSA instructor chatbot",
      kind: "personal",
      areas: ["llm-apps"],
      tags: ["Gemini", "Education"],
      summary: "Developed an AI chatbot that helps students learn Data Structures & Algorithms interactively.",
      status: "full",
      featured: false,
      order: 11,
      metrics: [{ value: "95%", label: "satisfaction in beta testing", source: "old site" }],
      stack: ["Python", "NLP", "Google Gemini", "Streamlit"],
      links: {
        repo: "https://github.com/KrishnaDabhi5/DSA-instructor.git",
        demo: "https://dsa-instructor-vvlobvgfo4vfkxowraieay.streamlit.app/",
      },
      body: {
        problem: "Students need personalized guidance and interactive practice for learning DSA concepts.",
        built: "Integrated Google Gemini API for intelligent query handling with topic recommendations.",
        result: "95% satisfaction in beta testing.",
      },
    },
    {
      slug: "job-hunt-automation",
      title: "Job-hunt automation (n8n)",
      kind: "personal",
      areas: ["automation"],
      tags: ["n8n", "Airtable", "Telegram"],
      summary:
        "Automated job search workflow using n8n: filters jobs based on skills and location, and sends updates via Telegram.",
      status: "full",
      featured: false,
      order: 12,
      metrics: [
        { value: "~90%", label: "less manual tracking", source: "résumé" },
        { value: "500+", label: "job postings processed a month", source: "old site" },
      ],
      stack: ["n8n", "Airtable", "Automation", "APIs"],
      links: {
        repo: "https://github.com/KrishnaDabhi5/Job-hunt",
        demo: "https://data459.app.n8n.cloud/workflow/owILLsypt6vS9u5w",
      },
      body: {
        problem: "Manual job searching is time-consuming and error-prone.",
        built: "Built automated workflow with n8n, integrated Airtable for data storage and Telegram for notifications.",
        result: "Reduced manual tracking effort by ~90% and automated 500+ job postings a month.",
      },
    },
  ]));

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

const byOrder = (a: Project, b: Project) => a.order - b.order;

export function getFeaturedProjects(): Project[] {
  return projects.filter((p) => p.featured).sort(byOrder);
}

export function getProjectGroups(): { kind: Kind; label: string; projects: Project[] }[] {
  return (Object.keys(KIND_LABELS) as Kind[]).map((kind) => ({
    kind,
    label: KIND_LABELS[kind],
    projects: projects.filter((p) => p.kind === kind).sort(byOrder),
  }));
}

/** The context line under a project title: client or company · role · period. A stated context wins. */
export function projectMeta(p: Project): string {
  if (p.context) return p.context;
  const client = p.client
    ? p.client.shown && p.client.name
      ? `${p.client.name} (${p.client.descriptor})`
      : p.client.descriptor.charAt(0).toUpperCase() + p.client.descriptor.slice(1)
    : undefined;
  return [client, p.role, p.period].filter(Boolean).join(" · ");
}
