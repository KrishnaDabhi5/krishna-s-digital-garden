# Portfolio redesign: design

Date: 2026-12-25 · Status: approved by Krishna on 2026-12-25 ("start working") · Live site today: https://krishnadabhi.vercel.app

Visual reference: mockup v4 (`.superpowers/brainstorm/761-1798180312/content/look-and-feel-v4.html`, kept out of git). It shows the Home hero in both approved looks, the temperature headline, the detection overlay, the proof strip, the Ask Krishna palette and the day/night switch.

---

## 1. Intent

Krishna Dabhi is an AI engineer in Surat, India (IST), working in LLM apps, RAG, agents, workflow automation and AI search visibility (SEO, AEO, GEO). They want their portfolio to win three kinds of work: **remote full-time roles, freelance projects and contract work**.

The current site is a one-page Lovable template. It reads as generic, its facts disagree with the résumé, and AI answer engines can't read it (the page is empty until JavaScript runs). Krishna asked for:

- separate pages
- animation
- something engaging, attractive and "more real"
- unique to them, and not a copy of their brother Rutvik's designer portfolio
- "something crazy" that they'd love

**The big idea: the site behaves like an AI system you can play with.** Every flourish shows a skill Krishna sells:

- The headline is made of real tokens, and a temperature slider rewrites it.
- The photo gets a detection overlay.
- ⌘K asks the site a question, and you watch the retrieval happen with sources.
- The 404 page is a "hallucination".

The idea is taken from Rutvik's site, where every detail proves the craft. His look is not taken.

## 2. Audiences and the one thing each should do

| Visitor | What they need in 10 seconds | Where they go |
|---|---|---|
| Hiring (recruiter, hiring manager, founder) | Who this is, proof, seniority, availability | **Hiring?** door → About (experience and résumé) → Contact |
| Client (freelance or contract) | Relevant work, what they can buy, trust | **Have a project?** door → Contact (project intent); Work and case studies on the way |

Both doors appear on Home and again at the end of most pages.

## 3. Goals

1. A first-time visitor understands within 5 seconds: AI engineer, what they build, proof, and how to reach them.
2. Separate pages: Home, Work, case studies, Lab, Writing, posts, About, Contact, 404.
3. "Real": a real photo, real client work, real numbers with sources, and honest labels on every demo.
4. Motion that delights but never blocks reading. It respects reduced-motion settings and stays fast on a mid-range phone.
5. The site is itself a showcase of Krishna's SEO, AEO and GEO work: every page is readable without JavaScript and has rich metadata.
6. Content stays easy to update: one file for profile facts, and one file per project and per post.

## 4. Non-goals

- A CMS, database or backend server.
- Paid LLM calls, or any API key in the browser for AI features.
- Comments, newsletters, accounts or analytics dashboards.
- More languages than English.

## 5. Anti-goals (failure even if it "works")

- It looks like Rutvik's site: dark background with a lime accent, a percentage preloader, particle fields, giant grotesk type, or "Ask ChatGPT about me" links.
- A chatbot that invents facts about Krishna.
- Demos or captions that claim a model ran when it didn't.
- Numbers that can't be traced to a source.
- Motion that hides content, hijacks scrolling or slows the first paint.
- Breaking existing links (old `/projects` and `/posts/...` URLs).

## 6. Constraints

- Build on the existing stack: Vite 5, React 18, TypeScript, Tailwind 3, shadcn/ui and React Router 6, hosted on Vercel. The project was made in Lovable (most commits are by `gpt-engineer-app[bot]`), so it should stay openable in Lovable where practical.
- Static hosting only. Anything "smart" runs in the visitor's browser or at build time.
- Work happens on `main` (Krishna's call, 2026-12-25). Commits stay local until Krishna says to push; Krishna redeploys from Vercel, which publishes the live site from the repo.
- Keep the post content and the local fonts (Newsreader is in `public/fonts`).

## 7. Approaches considered

| | Approach | Trade-offs |
|---|---|---|
| **A (chosen)** | Rebuild the pages on the current Vite and React app, and add build-time prerendering so every route ships as real HTML that React then takes over | Builds on what exists, Lovable can still open it, and hosting doesn't change. Prerendering a React app needs care with browser-only code. |
| B | Rewrite in Astro, with React only for the interactive parts | Fastest pages, best SEO by default, built-in page transitions. But it's a full rewrite, Lovable can't edit it, and it mixes two component models. |
| C | Keep the client-only app with no prerendering | Simplest. But many AI crawlers don't run JavaScript, so they'd see an empty page, which is a bad look for someone who sells AEO and GEO. |

Krishna left the technical choices to Claude, who wrote this document, so A is the choice.

## 8. Decisions already made with Krishna

- **Audience:** remote roles, freelance projects and contract work, all three.
- **Photo:** `public/images/krishna-portrait.png` (864×1152): coffee-brown suit, gold jewellery, laptop, cream sunlit wall. It is used as provided. It has a small Gemini mark in the bottom-right corner, which is left alone unless Krishna says otherwise. The older processed headshots in `public/images/headshot/` are not used on the site.
- **Looks:** both approved. **A "Sunlit cream"** is the day mode and **B "Espresso"** is the night mode. The site follows the visitor's system setting, and a moon/sun button in the nav switches between them. The new look spreads out in a circle from the button.
- **Palette** (taken from the photo):
  - Espresso `#1C110B`, mocha `#3B2318`, coffee `#623927`, coffee-2 `#7A4A33`, blazer `#4E2F24`
  - Gold `#D9A87C`, gold-deep `#8A5A2B`, gold-soft `#E9CFAA`
  - Latte `#C6B49C`, stone `#A7967F`, cream `#F2EBE0`, cream-2 `#E8DFD1`, sun `#FBF6EE`
  - Night background `#1A0F0A`
  - Muted text: `#6E5A47` on cream, `#BFAE98` on espresso
  - Contrast checks: espresso on cream is about 16:1, and gold on espresso is about 8.7:1. Gold `#D9A87C` is never used for text on cream (about 2.2:1); use gold-deep `#8A5A2B` instead (about 4.9:1).
- **Type:** Newsreader (a serif with an editorial voice) for display and body text, and IBM Plex Mono for the "machine voice": labels, token ids, traces and captions.
- **Hero content:** as in mockup v4.
  - Eyebrow: "Open to remote roles · freelance · contract — Surat, India (IST)".
  - Temperature slider from 0 to 1.3, default 0.45.
  - Four headline bands:
    - "AI Engineer — LLMs, RAG & workflow automation."
    - "I build AI that does the *boring* work."
    - "Agents that read the *PDFs*, so your team doesn't."
    - "I turn *coffee* into agents that run your Mondays."
  - The lede and the two doors.
- **Ask Krishna** runs in the visitor's browser, with no LLM, no API key and no cost (proposed at the start; no objection).

## 9. Site map

| Route | Page | Replaces |
|---|---|---|
| `/` | Home | `/` |
| `/work` | Work: project map and list | `/projects` (301 redirect) |
| `/work/:slug` | Case study | (new) |
| `/lab` | Lab: live demos | (new) |
| `/writing` | Writing index | `/posts` (301) |
| `/writing/:slug` | Post | `/posts/:id` (301; old ids are full titles, so keep a lookup table from old id to new slug) |
| `/about` | About, with `#experience` | (new) |
| `/contact` | Contact (`?intent=role\|contract\|project\|other`) | (new) |
| `*` | 404 "Hallucination detected" | NotFound |

Redirects live in `vercel.json` as real 301s, plus a client-side fallback for in-app links.

## 10. Global frame

**Header**
- Left: brand "Krishna Dabhi" with a small mono label "AI ENGINEER".
- Centre or right: Work · Lab · Writing · About · Contact.
- Right: the "Ask Krishna ⌘K" button (shows Ctrl K on Windows), a pulsing "Available" dot whose text comes from the profile, and the day/night button.
- The header is sticky and stays light; it gets a soft blurred background after scrolling.
- Mobile: a menu button opens a full-screen sheet with big serif links, and Ask Krishna becomes an icon. It must work at 360 px wide.

**Footer**
- A short sign-off. Keep Krishna's "Baibai ✌️" voice.
- Email, LinkedIn, GitHub, X, Instagram reels and Medium.
- Résumé link and © year.
- No claims about tracking or tech that aren't true.

**Themes**
- Tokens are CSS variables for A (day) and B (night); Tailwind reads them.
- First visit follows `prefers-color-scheme`. The toggle overrides it, and the choice is saved in `localStorage`.
- A tiny inline script in `<head>` sets the theme before first paint, so there's no flash of the wrong theme on prerendered pages.
- The circular reveal uses the View Transitions API. Browsers without it, or with reduced motion on, get an instant swap. CSS transitions are paused during the reveal so the new look appears crisp; mockup v4 has a working reference.

**Background texture**
- Light beams drift slowly across the page by day, and a warm glow sits behind the photo at night.
- A very light film grain covers everything.
- The beams pause when the tab is hidden and are switched off with reduced motion.

## 11. Pages

### Home `/`

1. **Hero** (mockup v4). An eyebrow line, the temperature slider, the tokenized headline, the lede, the two doors, and the portrait with its detection overlay and a "↻ run again" control.
   - **Real tokens.** Headlines are split with a real tokenizer (o200k_base, used by GPT-4o-class models) at build time. Hovering a token shows its real id.
     - Temperature changes which headline band shows and how loosely the tokens sit (tint, slight tilt).
     - Nothing claims that a model wrote the headline.
     - Screen readers get the whole sentence; the token pieces are hidden from them.
   - **Detection overlay.** Boxes for krishna, gold_chain and laptop, with a scan line. Above temperature 1.0 the labels turn playful ("krishna (caffeinated)").
     - The caption must be honest, e.g. "fig. 1 — detection overlay in the style of my YOLOv8 project".
     - It may only claim a real model run if real model output is used (see open items).
2. **Proof strip**, four numbers that count up once:
   - 10+ solutions delivered
   - 20–40 h of manual work saved per client team each week
   - up to 60% less support workload with RAG chatbots
   - 95%+ mAP on 43 traffic-sign classes at 30+ FPS
   - Each number carries its source (résumé or case study) and links to it.
3. **Selected work.** Three or four featured case studies as large cards with one result line each, then "See all work →". Initial picks: Strategic Layer SEO/AEO/GEO, Thai real-estate chatbots (Sparkbeta), the PropertyLoop fund-data chatbot, and traffic-sign detection. Final picks depend on which projects have full details at launch.
4. **What I do** (for clients). Four tiles, each linking to the Work page filtered to matching projects:
   - RAG chatbots and AI assistants
   - Workflow automation: blogs, leads, outreach
   - AI search visibility: SEO, AEO, GEO
   - AI features in apps and ML/vision
5. **Latest writing:** the three newest posts.
6. **Closing band:** the two doors again, plus "or press ⌘K and ask me anything".

### Work `/work`

- The page title streams in, then a one-line intro.
- **Project map** ("project space"):
  - Every project is a dot on a 2-D map, and similar projects sit close together.
  - Positions come from text embeddings of each project's summary, projected to 2-D. They're computed offline or at build time and committed, so builds never depend on downloading a model.
  - The caption says how the map was made. If the projection is unreadable, group dots by area instead and change the caption to "grouped by topic".
  - A project without stored coordinates is placed near the centre of its area automatically, so adding a project never needs ML tooling.
  - Dots are coloured by area: RAG & chatbots · automation · search visibility · vision & generative · data & analytics · LLM apps.
  - Hovering or focusing a dot shows a preview card, and clicking opens the case study.
  - Filters by area and by kind: Client work · Sparkbeta Tech · College & personal.
  - Fully keyboard-usable. On phones it can collapse into the list below with the area chips (builder's call).
- **List** below the map, grouped by kind. Each item shows the title, a one-line outcome, tags and the year.

### Case study `/work/:slug`

A scroll story, with sections revealing as you read:

- **Header:** title (streams in); context line (client or company · role · period); tags; public links (live, demo, GitHub) where they exist.
- **The problem.**
- **What I built:**
  - An architecture diagram. Nodes and edges are defined in the project's content file and drawn as SVG, and the lines draw themselves as the diagram scrolls into view.
  - Prose and an optional screenshot or recording, labelled as such.
- **Result:** numbers count up, or a qualitative outcome when there are no numbers. Never invent metrics.
- **Stack.**
- **"Ask about this project":** opens Ask Krishna with project-specific suggestions.
- **Next project →**

A project can be marked as anonymised, which shows a descriptor ("a UK real-estate platform") instead of the client's name.

### Lab `/lab`

Intro: small things that run in your browser, each labelled **live**, **replay** or **illustration**.

v1 has three live demos:

1. **Tokenizer playground.** Type anything to see coloured tokens with their real ids (o200k_base), the token count and the characters per token. The encoder loads lazily.
2. **RAG inspector.** The Ask Krishna engine, laid open:
   - Pick or type a question.
   - See the passages, their scores, the threshold and why the answer cites what it cites.
   - Sliders for top-k and the threshold.
3. **AEO/GEO page check.** Paste a page's HTML (URLs can't be fetched from the browser) and get checks with fixes:
   - title and meta description, one h1, heading order, canonical, robots meta, Open Graph
   - JSON-LD presence, parsing and types; FAQ/HowTo markup
   - alt-text coverage and main-content length
   - This shows off Krishna's SEO/AEO/GEO service.

Backlog, not v1: BANT lead scorer, an animated replay of a blog/lead/outreach automation run, and YOLO running in the browser.

### Writing `/writing` and `/writing/:slug`

- **Index:**
  - Search and tag filter (they exist today; restyle them).
  - A featured post.
  - A list with date, reading time and tags.
  - Medium posts marked "on Medium ↗".
- **Post page:**
  - Comfortable reading width, with the existing markdown and KaTeX rendering.
  - A reading-progress bar, and a table of contents on long posts.
  - "N tokens" shown next to the reading time, counted with the real tokenizer at build time.
  - Previous and next links.

### About `/about`

- The portrait, larger, with the detection overlay. Hovering or focusing a box shows a small note, and the notes are playful but true.
- A short first-person bio.
- **Experience timeline** (`#experience`):
  - Freelance AI & Data Engineer, remote, Jun 2025–present
  - Artificial Intelligence Engineer, Sparkbeta Tech, Surat, on-site, Jan–Dec 2026
  - B.Tech in AI & Data Science, SCET Surat, 2022–2026, CGPA 9.03
- **Skills**, grouped as on the résumé: AI/ML & GenAI · Data & Cloud · Development & Automation.
- **Certifications**, the résumé list:
  - Gemini for Data Scientists and Analysts
  - Prompt Engineering for Everyone
  - Python (Basic)
  - HackerRank Problem Solving (Basic)
  - Deloitte Australia Data Analytics
  - LinkedIn Learning ML Foundations
  - Google Analytics
  - Google Cloud Arcade Facilitator Program 2025 (Cohort 1, Trooper Tier)
- **Languages:** Gujarati (native), Hindi (full professional), English (professional working).
- **Résumé** view/download button. The link lives in the profile file.
- **"Hiring?" box:** the remote roles Krishna wants (AI engineer: LLM apps, RAG, agents, automation) and a contact button.

### Contact `/contact`

- **Intent cards:** Full-time remote role · Contract role · Freelance project · Something else. `?intent=` preselects one.
- Each intent shows a short form: name, email, company and message, plus intent-specific fields.
  - Project: what to build, timeline, optional budget range.
  - Role: title and a link to the job description.
- **Sending:**
  - If a form-to-email key is configured (`VITE_FORM_ENDPOINT`/key, e.g. Web3Forms), the form posts there.
  - Otherwise it opens the visitor's email app pre-filled to Krishna's public address (the one already on the current site).
  - A "copy email" button is always visible.
  - A honeypot field catches spam.
- **Other ways:** LinkedIn, GitHub and X, plus a "Book a call" button if Krishna provides a scheduling link.
- The phone number on the résumé is **not** shown on the site.

### 404 `*`

- "Hallucination detected."
- The requested path is shown as generated tokens, struck through, with "confidence 0.03".
- The three closest real pages (fuzzy match) are offered, along with Ask Krishna.

## 12. Ask Krishna (⌘K)

- **Opens from:** the nav button, ⌘K/Ctrl K anywhere, and "Ask about this" links. Esc closes it, and focus is trapped and returned.
- **UI** (as in the mockup):
  - An input and 3–4 suggested questions; on a case study, the suggestions are about that project.
  - Trace lines and the retrieved passages, each with its source label and a score bar.
  - An answer that types out with citation markers `[n]`, each linking to its source page or section.
- **Engine** (entirely in the browser):
  - **Index:** built at build time from the profile, projects, posts, services and a curated FAQ.
  - **Retrieval:**
    - BM25 lexical search.
    - Optional semantic re-ranking with a small embedding model (at most about 3 MB, lazy-loaded when the palette first opens and then cached). If it fails to load, BM25 runs alone.
  - **Answers are extractive.** Use the best-matching curated FAQ answer (written in Krishna's voice from the résumé and projects) or stitch together the top passages. Every sentence cites a source.
  - **Below the score threshold:** "That's not in my notes. Ask me directly →", linking to Contact.
  - **It never generates new facts.**
- **Honesty:**
  - The trace describes exactly what ran. For example, "BM25 over 62 passages" is fine; "384-d vector" only appears if embeddings actually ran.
  - The footer says: "Runs in your browser. Nothing you type leaves this page." That must stay true: no logging and no network calls with the question.

## 13. Motion system

| Motion | Where | Rule |
|---|---|---|
| Token-streamed headings | Each page's h1 on first view | Total ≤ 900 ms. The caret blinks, then fades. Screen readers get the full text at once. |
| Page transitions | Route changes | The old page fades out quickly and the new heading streams in. Use the View Transitions API for in-app navigation where available, otherwise a fade. |
| Day/night reveal | Theme toggle | Circular reveal from the button, about 900 ms. |
| Detection scan | Home hero, About | Plays once on load; "run again" replays it. |
| Scroll reveals | Sections | Fade and rise once on entering view. No scroll-jacking, no pinning longer than one screen. |
| Count-ups | Proof strip, case-study results | Once, on first view. |
| Diagram drawing | Case studies | SVG strokes draw as the diagram enters view. |
| Micro-interactions | Links, doors, cards, chips | Underline sweep, arrow nudge, slight lift. |
| Ambient | Beams by day, glow by night | Slow (24 s cycles), paused when hidden. |

**Reduced motion:** no movement. Things appear instantly (fades at most), headlines show whole, there are no beams, and the theme swaps instantly.

**No preloader.**

## 14. SEO, AEO and GEO (the site as proof)

- **Real HTML for every page.** Every route is prerendered at build time with its own `<title>`, meta description, canonical URL (`https://krishnadabhi.vercel.app/...` from one site config), and Open Graph and Twitter tags.
- **JSON-LD structured data:**
  - Person: name, jobTitle, Surat/IN, `sameAs` links, `knowsAbout`
  - WebSite
  - ProfilePage (About)
  - BlogPosting (posts)
  - CreativeWork or similar (case studies)
  - It must validate in Google's Rich Results Test.
- **Crawler files:**
  - `sitemap.xml`
  - `robots.txt`, allowing AI crawlers
  - `llms.txt`: a plain summary of who Krishna is, with links to key pages
  - an RSS feed for Writing
- **Markup:** one h1 per page, landmarks, descriptive link text, and alt text on every image.
- **Old metadata gets fixed.** Today the title says "AI/ML Enthusiast & Researcher". It becomes "Krishna Dabhi — AI Engineer (LLMs, RAG & automation)" or similar.
- **Share image:** at least one branded image (photo, name, title) for all pages. Per-post share images are a nice-to-have.

## 15. Quality bars

- **Performance:**
  - Home on a mid-range phone over 4G: Largest Contentful Paint ≤ 2.5 s.
  - Lighthouse mobile targets: Performance ≥ 90, SEO 100, Accessibility ≥ 95, Best Practices 100.
  - JavaScript loaded up front on Home ≤ 180 KB gzipped. Ask Krishna's engine and the Lab demos load lazily.
  - The portrait ships as AVIF/WebP in two or three sizes with explicit dimensions, ≤ 200 KB at hero size.
  - Fonts are self-hosted woff2, subset where possible, with `font-display: swap`. Drop Inter and Merriweather if nothing uses them.
- **Accessibility:**
  - WCAG 2.2 AA: contrast as in §8, visible focus, full keyboard use (palette, map, toggle, forms) and labelled controls.
  - The temperature slider has an accessible name and value.
  - Motion obeys reduced-motion settings.
- **Browsers:** current Chrome, Safari, Firefox and Edge, plus iOS Safari and Android Chrome. Effects degrade gracefully, for example no View Transitions in some browsers.

## 16. Content

**Sources of truth, in order:**
1. Krishna's own statements (in chat, edits and reviews).
2. The résumé (Dec 2026).
3. The old site, for college projects only.

Every number stores its source.

**Files:**
- `src/content/profile.ts`: name, titles, location/timezone, availability text, contact links, résumé URL, roles, education, certifications, languages, skills, proof numbers (each with its source).
- `src/content/projects/*`: one file per project.
  - Fields: slug, title, kind (`client`/`sparkbeta`/`college`), client (name, `shown`, descriptor), role, period, areas, tags, summary, outcome, metrics (value, label, source), links (live, demo, repo), featured, order, diagram (nodes, edges).
  - Body sections: problem, what I built, result, next.
- `src/content/posts/*.md`: the inline posts move out of `posts.ts` into markdown with frontmatter (slug, title, date, tags, excerpt, externalUrl, featured). Medium posts stay as links.
- `src/content/faq.ts`: curated questions and answers for Ask Krishna.
- **Schemas:** zod schemas fail the build when a required field is missing.
- **Generated at build:**
  - search index
  - headline tokens and post token counts
  - sitemap, RSS and `llms.txt`
  - map coordinates (committed)

**Projects at launch.** Facts are only those given; missing details are marked as placeholders, never invented.

| Kind | Project | Known | Missing (ask Krishna) |
|---|---|---|---|
| Client (latest) | SEO, AEO & GEO for Strategic Layer (https://strategiclayer.com), Rick Winde's company | Scope: SEO, AEO, GEO. Krishna approved naming it. | What was done, results, period |
| Take-home task (unpaid; Krishna confirmed on 2026-12-25) | Fund-data chatbot for PropertyLoop (https://www.propertyloop.co.uk), UK real estate | From the email thread Krishna shared (19–20 Jan 2026): a task from PropertyLoop's hiring team. Answers only from two CSV files (holdings, trades), otherwise replies "Sorry, cannot find the answer". Rule-based (pandas plus pattern matching, 20+ query types) with optional OpenAI; Gradio UI; all tests passing; delivered within 24 hours; Loom demo. Krishna approved naming it. | Can the Loom demo be linked? Never publish PropertyLoop's data files or staff details. |
| Client | AI trip planner for a travel agency | Trip planner | What it does, stack, results, agency name or descriptor |
| Sparkbeta | Admin and user chatbots for a real-estate company in Thailand | Two bots, admin and user | What each does, stack, results |
| Sparkbeta | Growth automations: blog, lead generation, outreach | Three automation areas | Tools (n8n? Zapier? Python?), volume, time saved |
| Sparkbeta | AI face swap in a Flutter app | Model integrated into a Flutter app | Model, on-device or API, what the app is |
| College | Traffic-sign detection (YOLOv8, GTSRB ~50,000 images, 43 classes) | 95%+ mAP, 30+ FPS (résumé), GitHub and Streamlit demo | — |
| College | AI review-draft assistant | Drafts a review from a real customer's own input; the customer approves it and posts it themselves (Krishna, 2026-12-25). It runs on Krishna's own model, trained on 10,000+ reviews without LLM APIs (Krishna confirmed on 2026-12-25; figure from the old site). GitHub and demo links. | — |
| College | Music recommendation (hybrid) | Old-site text, GitHub and demo | — |
| College | Spotify analytics (Power BI, 10,000+ tracks) | Résumé and old site, file link | — |
| College | DSA instructor chatbot (Gemini) | Old-site text, GitHub and demo | — |
| College | Job-hunt automation (n8n, Airtable, Telegram) | ~90% less manual tracking (résumé) | — |

**Projects still missing details** ship as brief entries until the details arrive:
- On Work they get a card with the title, the client name or descriptor, a one-line description and tags.
- They get no case-study page and no invented details.
- They become full case studies when the details arrive.
- The build fails if placeholder text is left in a published case study.

**Fixes to old content:**
- Freelance start: Jun 2025, not "2022, 4+ years".
- Sparkbeta: the old site says "Data Engineer". Use **Artificial Intelligence Engineer**, as on the résumé (Krishna confirmed on 2026-12-25).
- Traffic signs: 95%+ mAP at 30+ FPS, not "94% accuracy".
- Review generator: the old site says it "generates natural, human-like Google reviews". Krishna confirmed it drafts a review from a real customer's input, and the customer approves it and posts it themselves. Describe it exactly that way, never as generating reviews: writing reviews for customers who didn't write them breaks Google's review policy and the US FTC's 2024 fake-review rule.
- The post "My Freelance Journey: … Three Years …" conflicts with the Jun 2025 start. It's Krishna's writing, so flag it rather than edit it.
- The site title and descriptions in `index.html` (see §14).

## 17. Honesty rules ("more real")

1. Every number has a recorded source.
2. Every demo, image and caption says what it is: live, replay or illustration.
3. Ask Krishna quotes and cites, and says "not in my notes" otherwise.
4. Client names appear only with Krishna's OK; otherwise use descriptors.
5. Nothing claims a model ran unless it did.

## 18. Delivery

- **Branch:** work on `main` (Krishna's call, 2026-12-25). Nothing is pushed or deployed without Krishna's go-ahead; Krishna redeploys from Vercel. Krishna reviews on a local preview.
- **Phases**, each ending in something Krishna can click through:
  1. **Foundation:** theme tokens and toggle, fonts, layout shell (header, footer, mobile menu), all routes and redirects, content files and schemas, prerendering with metadata, sitemap, robots and `llms.txt`.
  2. **Pages:** Home, Work (map and list), case-study template, About, Contact, Writing restyle, 404.
  3. **Ask Krishna** (index, engine, palette) and the **Lab** demos.
  4. **Polish and launch checks:** motion pass, share images, accessibility audit, performance budget, Lighthouse, link check, content review with Krishna.
- **Tests:**
  - Unit tests for the content schemas, the retrieval engine, the build-time token step, the redirect map and the 404 matcher.
  - Component tests for the palette keyboard flow, the theme toggle and the contact intent form.
  - A build check that every route prerenders with a title, description and canonical URL.
  - axe and Lighthouse checks on key pages.

## 19. Left to the builder

- **Libraries:** the prerendering tool or approach, the animation library (or none), and the exact BM25 or embedding implementation and model.
- **Visual details:** the map's projection and styling, component structure, the mobile menu pattern, how share images are made, and which shadcn components and unused dependencies to remove.
- **Copy:** edits within the honesty rules. Krishna reviews all copy before launch.

## 20. Open items for Krishna

These don't block building; placeholders are used until they're answered.

Resolved on 2026-12-25:
- Strategic Layer (Rick Winde's company) and PropertyLoop may be named.
- The Sparkbeta title is Artificial Intelligence Engineer.
- The review generator is a draft assistant: the customer approves the review and posts it.
- PropertyLoop was an unpaid take-home task, so it stays framed as one.
- The review generator runs on Krishna's own model, trained without an LLM (the résumé's LLM wording is out of date).

Still open:

1. Details for the remaining new projects (Strategic Layer, the trip planner, the Thai chatbots, the automations, face swap): what it does, one result, the tools, and a public link or screenshot if allowed.
2. PropertyLoop: can the Loom demo be linked?
3. Contact extras, all optional:
   - a scheduling link (e.g. Calendly)
   - a free form-to-email key, so messages arrive without the visitor's email app
   - a reply-time promise ("I reply within 1–2 working days")
4. Résumé: keep the Google Drive link (today the link changes each time it's re-uploaded) or host the PDF on the site?
5. Detection overlay: keep it as an honest illustration, or run real YOLO on the photo once and use its actual boxes?
