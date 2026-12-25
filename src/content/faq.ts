import type { Source } from "@/ask/types";

/**
 * Curated answers for Ask Krishna, in Krishna's voice. Every sentence restates something the site
 * already says and names the page that says it; nothing here adds a fact. Krishna approved the
 * approach on 25 Dec 2026 and reads the wording before launch.
 */
export type FaqEntry = { id: string; q: string; also: string[]; a: { text: string; source: Source }[] };

const ABOUT: Source = { label: "About", href: "/about" };
const EXPERIENCE: Source = { label: "About · Experience", href: "/about#experience" };
const SKILLS: Source = { label: "About · Skills", href: "/about#skills-title" };
const CONTACT: Source = { label: "Contact", href: "/contact" };

export const FAQ: FaqEntry[] = [
  {
    id: "who-are-you",
    q: "Who are you?",
    also: ["Who is Krishna Dabhi?", "Introduce yourself", "What do you do?", "What do you build?"],
    a: [
      { text: "I'm an AI engineer in Surat, India.", source: ABOUT },
      { text: "I build LLM-powered apps, RAG chatbots, AI agents and workflow automation.", source: ABOUT },
    ],
  },
  {
    id: "open-to-work",
    q: "Are you open to work?",
    also: ["Are you open to remote work?", "Are you available for hire?", "Do you take freelance or contract work?", "remote job opportunities", "Where are you based?", "location and time zone"],
    a: [
      { text: "I'm open to remote full-time roles, freelance projects and contract work.", source: CONTACT },
      { text: "I'm based in Surat, India, on IST (UTC+5:30).", source: ABOUT },
    ],
  },
  {
    id: "rag-experience",
    q: "Have you built RAG chatbots?",
    also: ["Tell me about the RAG chatbots", "RAG experience", "chatbot projects", "retrieval-augmented generation"],
    a: [
      { text: "As a freelancer I developed RAG-based chatbots using client knowledge bases, reducing customer support workload by up to 60%.", source: EXPERIENCE },
      {
        text: "At Sparkbeta Tech I helped test and build parts of two AI chatbots for Tajlandia.com, a real-estate company in Thailand.",
        source: { label: "Admin and user chatbots for Tajlandia.com", href: "/work/thai-real-estate-chatbots" },
      },
      {
        text: 'For PropertyLoop\'s hiring process I built a chatbot that answers questions about fund holdings and trades, and says "Sorry, cannot find the answer" instead of guessing.',
        source: { label: "Fund-data chatbot for PropertyLoop", href: "/work/propertyloop-fund-data-chatbot" },
      },
    ],
  },
  {
    id: "automation-experience",
    q: "What automation have you built?",
    also: ["workflow automation experience", "n8n", "Zapier", "do you automate workflows"],
    a: [
      { text: "As a freelancer I automated SaaS and e-commerce workflows with n8n, Zapier and Python, saving clients 20-40 hours of manual work per week.", source: EXPERIENCE },
      { text: "At Sparkbeta Tech I built blog, lead-generation and outreach automations.", source: EXPERIENCE },
      {
        text: "My job-hunt automation in n8n filters jobs by skills and location and sends updates via Telegram.",
        source: { label: "Job-hunt automation (n8n)", href: "/work/job-hunt-automation" },
      },
    ],
  },
  {
    id: "search-visibility",
    q: "Do you do SEO, AEO and GEO?",
    also: ["search engine optimisation", "AI search visibility", "answer engine optimization", "generative engine optimization"],
    a: [
      { text: "Yes: SEO, AEO and GEO, so search engines and AI answer engines can find and quote you.", source: { label: "What I do · AI search visibility", href: "/work?area=search-visibility" } },
      {
        text: "For Strategic Layer, Rick Winde's technology consultancy, I worked in a small team on a new site built so search engines and AI answer engines can read and cite it.",
        source: { label: "SEO, AEO & GEO for Strategic Layer", href: "/work/strategic-layer-ai-search" },
      },
    ],
  },
  {
    id: "sparkbeta",
    q: "What did you do at Sparkbeta Tech?",
    also: ["Sparkbeta", "your job", "work experience"],
    a: [
      { text: "I spent 2026 as an Artificial Intelligence Engineer at Sparkbeta Tech in Surat.", source: EXPERIENCE },
      { text: "I developed and deployed AI/ML pipelines, LLM-powered applications and RAG solutions.", source: EXPERIENCE },
      { text: "I also integrated an AI face-swap model into a Flutter app.", source: EXPERIENCE },
    ],
  },
  {
    id: "education",
    q: "What is your education?",
    also: ["degree", "college", "CGPA", "university", "where did you study"],
    a: [{ text: "I studied a B.Tech in Artificial Intelligence & Data Science at SCET, Surat, from 2022 to 2026, with a CGPA of 9.03/10.", source: EXPERIENCE }],
  },
  {
    id: "stack",
    q: "What is your tech stack?",
    also: ["skills", "tools", "which technologies do you use", "languages and frameworks"],
    a: [
      { text: "For AI I work with LLMs (OpenAI, Claude, Gemini), RAG, LangChain, Hugging Face, vector databases, PyTorch and scikit-learn.", source: SKILLS },
      { text: "For data: Python, SQL, Apache Airflow, dbt, PostgreSQL and BigQuery.", source: SKILLS },
      { text: "For building and automating: FastAPI, Docker, n8n, Zapier, Power BI and Streamlit.", source: SKILLS },
    ],
  },
  {
    id: "propertyloop",
    q: "What did you build for PropertyLoop?",
    also: ["PropertyLoop", "take-home task", "fund data chatbot"],
    a: [
      { text: "It was a take-home task in PropertyLoop's hiring process, in January 2026.", source: { label: "Fund-data chatbot for PropertyLoop", href: "/work/propertyloop-fund-data-chatbot" } },
      {
        text: "I built a rule-based engine (pandas plus pattern matching) that classifies each question into one of 20+ types and computes the answer from the data.",
        source: { label: "Fund-data chatbot for PropertyLoop · What I built", href: "/work/propertyloop-fund-data-chatbot" },
      },
      {
        text: 'It returned "Sorry, cannot find the answer" for anything outside the data, and I delivered it within 24 hours.',
        source: { label: "Fund-data chatbot for PropertyLoop · Result", href: "/work/propertyloop-fund-data-chatbot" },
      },
    ],
  },
  {
    id: "how-to-contact",
    q: "How do I hire you?",
    also: ["How can I contact you?", "get in touch", "email you", "book a call"],
    a: [
      { text: "Use the contact form: pick a full-time role, a contract or a freelance project, and it asks the right questions.", source: CONTACT },
      { text: "I reply within two working days.", source: CONTACT },
    ],
  },
];
