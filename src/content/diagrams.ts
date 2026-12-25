import type { Diagram } from "./schema";

/**
 * How each documented project fits together. Every label restates that project's own text in projects.ts
 * (summary, body or metrics); nothing here adds a fact. Projects without enough detail get no diagram.
 */
export const DIAGRAMS: Record<string, Diagram> = {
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
