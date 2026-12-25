import { ProfileSchema } from "./schema";

/**
 * Profile facts. Sources, in order: Krishna's own statements, the résumé (Dec 2026),
 * the old site (college projects only). Every proof number names its source.
 */
export const profile = ProfileSchema.parse({
  title: "AI Engineer",
  tagline: "Generative AI, LLMs, RAG & workflow automation",
  location: "Surat, Gujarat, India",
  timezone: "IST (UTC+5:30)",
  availability: {
    eyebrow: "Open to remote roles · freelance · contract",
    summary: "Open to remote full-time roles, freelance projects and contract work.",
    open: ["Remote full-time roles", "Freelance projects", "Contract work"],
  },
  bio: [
    "I'm an AI engineer in Surat, India. I build LLM-powered apps, RAG chatbots, AI agents and workflow automation.",
    "I've delivered 10+ solutions for startups and businesses across the US, Canada and Europe, and spent 2026 as an Artificial Intelligence Engineer at Sparkbeta Tech.",
  ],
  experience: [
    {
      role: "Freelance AI & Data Engineer",
      org: "Freelance",
      place: "Remote · clients in the US, Canada and Europe",
      start: "2025-06",
      end: null,
      points: [
        "Built LLM-powered agents and applications using LangChain, OpenAI, Claude and Gemini APIs for document processing, BANT-based lead qualification and business workflow automation.",
        "Developed RAG-based chatbots using client knowledge bases, reducing customer support workload by up to 60%.",
        "Designed ETL pipelines with Apache Airflow, dbt and PostgreSQL; built Power BI dashboards and Python analytics systems for business decision-making; performed data scraping for market research and competitive intelligence.",
        "Automated SaaS and e-commerce workflows with n8n, Zapier and Python, saving clients 20-40 hours of manual work per week; trained ML and NLP models for classification, prediction and sentiment analysis.",
      ],
    },
    {
      role: "Artificial Intelligence Engineer",
      org: "Sparkbeta Tech",
      place: "Surat, Gujarat, India · full-time, on-site",
      start: "2026-01",
      end: "2026-12",
      points: [
        "Developed and deployed AI/ML pipelines, LLM-powered applications and RAG solutions, integrating APIs to enable intelligent automation and scalable AI products.",
        "Collaborated with cross-functional teams to optimize model performance, improve data quality checks and reduce downstream pipeline errors.",
        "Helped build an admin chatbot and a user chatbot for a real-estate company in Thailand.",
        "Built blog, lead-generation and outreach automations.",
        "Integrated an AI face-swap model into a Flutter app.",
      ],
    },
  ],
  education: [
    {
      degree: "B.Tech, Artificial Intelligence & Data Science",
      school: "Sarvajanik College of Engineering & Technology (SCET), Surat",
      start: "2022",
      end: "2026",
      grade: "CGPA 9.03/10",
    },
  ],
  skills: [
    {
      group: "AI/ML & GenAI",
      items: [
        "LLMs (OpenAI, Claude, Gemini)", "RAG", "LangChain", "Hugging Face", "vector databases",
        "prompt engineering", "NLP", "computer vision", "PyTorch", "TensorFlow", "scikit-learn", "OpenCV",
      ],
    },
    {
      group: "Data & Cloud",
      items: ["Python", "SQL", "ETL", "Apache Airflow", "dbt", "PostgreSQL", "MongoDB", "BigQuery", "Oracle", "Firebase", "AWS"],
    },
    {
      group: "Development & Automation",
      items: ["FastAPI", "Docker", "Git", "GitHub", "n8n", "Zapier", "Power BI", "Streamlit", "Copilot Studio"],
    },
  ],
  certifications: [
    "Gemini for Data Scientists and Analysts",
    "Prompt Engineering for Everyone",
    "Python (Basic)",
    "HackerRank Problem Solving (Basic)",
    "Deloitte Australia Data Analytics",
    "LinkedIn Learning ML Foundations",
    "Google Analytics",
    "Google Cloud Arcade Facilitator Program 2025 (Cohort 1, Trooper Tier)",
  ],
  languages: [
    { name: "Gujarati", level: "Native" },
    { name: "Hindi", level: "Full professional" },
    { name: "English", level: "Professional working" },
  ],
  proof: [
    { value: 10, suffix: "+", label: "AI & automation solutions delivered", source: "résumé" },
    { prefix: "20–", value: 40, suffix: " h", label: "of manual work saved for clients every week", source: "résumé" },
    { prefix: "up to ", value: 60, suffix: "%", label: "less support workload with RAG chatbots", source: "résumé" },
    {
      value: 95,
      suffix: "%+",
      label: "mAP on 43 traffic-sign classes, at 30+ FPS",
      source: "résumé",
      href: "/work/traffic-sign-detection",
    },
  ],
});
