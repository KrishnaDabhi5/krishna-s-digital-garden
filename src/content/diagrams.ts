import type { Diagram } from "./schema";

/**
 * How each documented project fits together. Every label restates that project's own text in projects.ts
 * (summary, body or metrics); nothing here adds a fact. Projects without enough detail get no diagram.
 */
export const DIAGRAMS: Record<string, Diagram> = {
  "strategic-layer-ai-search": {
    nodes: [
      { id: "content", label: "Page content and FAQs", col: 0, row: 0 },
      { id: "next", label: "Next.js static export", col: 1, row: 0 },
      { id: "checks", label: "Build checks: title, canonical, JSON-LD", col: 2, row: 0 },
      { id: "html", label: "Pre-rendered HTML, sitemap, llms.txt", col: 3, row: 0 },
      { id: "engines", label: "Search engines and AI answer engines", col: 3, row: 1 },
    ],
    edges: [
      { from: "content", to: "next" },
      { from: "next", to: "checks" },
      { from: "checks", to: "html" },
      { from: "html", to: "engines" },
    ],
  },
  "thai-real-estate-chatbots": {
    nodes: [
      { id: "buyer", label: "Buyer on the website", col: 0, row: 0 },
      { id: "pub", label: "Public chatbot: gpt-4o-mini, EN/PL/TH", col: 1, row: 0 },
      { id: "db", label: "PostgreSQL + pgvector listings", col: 2, row: 0 },
      { id: "cards", label: "Property cards, viewings, leads", col: 3, row: 0 },
      { id: "admin", label: "Company admins", col: 0, row: 1 },
      { id: "adv", label: "Admin advisor: Claude", col: 1, row: 1 },
      { id: "tools", label: "Reports, Drive, Gmail, Calendar (two-step confirm)", col: 2, row: 1 },
      { id: "audit", label: "Audit log", col: 3, row: 1 },
    ],
    edges: [
      { from: "buyer", to: "pub" },
      { from: "pub", to: "db" },
      { from: "db", to: "cards" },
      { from: "admin", to: "adv" },
      { from: "adv", to: "db" },
      { from: "adv", to: "tools" },
      { from: "tools", to: "audit" },
    ],
  },
  "propertyloop-fund-data-chatbot": {
    nodes: [
      { id: "ui", label: "Gradio chat", col: 0, row: 1 },
      { id: "cls", label: "Classifier: 20+ question types", col: 1, row: 1 },
      { id: "llm", label: "OpenAI (optional path)", col: 2, row: 0 },
      { id: "data", label: "pandas over the holdings and trades CSVs", col: 2, row: 1 },
      { id: "ans", label: "Answer from the data", col: 3, row: 0 },
      { id: "none", label: "“Sorry, cannot find the answer”", col: 3, row: 2 },
    ],
    edges: [
      { from: "ui", to: "cls" },
      { from: "cls", to: "data" },
      { from: "cls", to: "llm" },
      { from: "data", to: "ans" },
      { from: "llm", to: "ans" },
      { from: "data", to: "none" },
    ],
  },
  "traffic-sign-detection": {
    nodes: [
      { id: "gtsrb", label: "GTSRB: ~50,000 images, 43 classes", col: 0, row: 0 },
      { id: "yolo", label: "YOLOv8 with transfer learning", col: 1, row: 0 },
      { id: "det", label: "Real-time detection, 30+ FPS", col: 2, row: 0 },
    ],
    edges: [
      { from: "gtsrb", to: "yolo" },
      { from: "yolo", to: "det" },
    ],
  },
  "review-draft-assistant": {
    nodes: [
      { id: "input", label: "The customer's own input", col: 0, row: 0 },
      { id: "model", label: "My text-generation model (10,000+ reviews)", col: 1, row: 0 },
      { id: "draft", label: "Draft review", col: 2, row: 0 },
      { id: "post", label: "Customer approves and posts it", col: 3, row: 0 },
    ],
    edges: [
      { from: "input", to: "model" },
      { from: "model", to: "draft" },
      { from: "draft", to: "post" },
    ],
  },
  "music-recommender": {
    nodes: [
      { id: "content", label: "Content-based: cosine similarity", col: 0, row: 0 },
      { id: "users", label: "User profiling: collaborative", col: 0, row: 1 },
      { id: "recs", label: "Recommendations", col: 1, row: 0 },
    ],
    edges: [
      { from: "content", to: "recs" },
      { from: "users", to: "recs" },
    ],
  },
  "dsa-instructor-chatbot": {
    nodes: [
      { id: "q", label: "Student's question", col: 0, row: 0 },
      { id: "gemini", label: "Google Gemini API", col: 1, row: 0 },
      { id: "ans", label: "Answer and topic recommendations", col: 2, row: 0 },
    ],
    edges: [
      { from: "q", to: "gemini" },
      { from: "gemini", to: "ans" },
    ],
  },
  "job-hunt-automation": {
    nodes: [
      { id: "jobs", label: "Job postings", col: 0, row: 0 },
      { id: "n8n", label: "n8n workflow", col: 1, row: 0 },
      { id: "airtable", label: "Airtable for storage", col: 2, row: 0 },
      { id: "tg", label: "Telegram notifications", col: 2, row: 1 },
    ],
    edges: [
      { from: "jobs", to: "n8n" },
      { from: "n8n", to: "airtable" },
      { from: "n8n", to: "tg" },
    ],
  },
};
