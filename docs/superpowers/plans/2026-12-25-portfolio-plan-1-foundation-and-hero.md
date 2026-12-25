# Portfolio Redesign, Plan 1: Foundation and Home Hero. Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the one-page Lovable site with a prerendered multi-page shell. It has real content, both approved looks (day and night) with the circular switch, and the Home hero from mockup v4.

**Architecture:** The existing Vite + React SPA stays.
- **Routes:** a single `RouteObject[]` used by two entries. The client (`main.tsx`) hydrates prerendered HTML. The server (`entry-server.tsx`) renders with `StaticRouter`.
- **Prerendering:** after `vite build`, an SSR build plus `scripts/prerender.mjs` write one HTML file per route. The same script writes the sitemap, robots, `llms.txt` and RSS.
- **Content:** lives in typed, zod-validated modules under `src/content/`.
- **Theme:** an inline head script applies the theme before first paint. React reads it from the DOM.

**Tech Stack:**
- Vite 5, React 18, TypeScript, Tailwind 3, shadcn/ui, React Router 6
- react-helmet-async 2 (head tags), zod 3 (content schemas)
- gpt-tokenizer (o200k_base, build-time tokens), @fontsource/ibm-plex-mono
- Vitest 3, Testing Library, jsdom

**Spec:** `docs/superpowers/specs/2026-12-25-portfolio-redesign-design.md`. Visual reference: `.superpowers/brainstorm/761-1798180312/content/look-and-feel-v4.html` (local only).

This is plan 1 of 4. The later plans are listed at the end.

## Global Constraints

- **Branch:** work happens on `main` (Krishna said so on 2026-12-25). Commits are local; never push or deploy without Krishna's go-ahead. Krishna redeploys from Vercel.
- **Stack:** stay on Vite 5 + React 18 + TypeScript + Tailwind 3 + shadcn/ui + React Router 6. It must stay openable in Lovable, so `vite` dev keeps working with `index.html` → `src/main.tsx`.
- **npm only:** use npm for installs. `bun.lockb` is reconciled in plan 4 before any deploy.
- **Canonical origin:** `https://krishnadabhi.vercel.app`, with no trailing slash on page URLs.
- **Palette:** espresso `#1C110B` · mocha `#3B2318` · coffee `#623927` · coffee-2 `#7A4A33` · blazer `#4E2F24` · gold `#D9A87C` · gold-deep `#8A5A2B` · gold-soft `#E9CFAA` · latte `#C6B49C` · stone `#A7967F` · cream `#F2EBE0` · cream-2 `#E8DFD1` · sun `#FBF6EE` · night background `#1A0F0A` · muted text `#6E5A47` (day) and `#BFAE98` (night).
- **Gold on cream:** gold `#D9A87C` is never used as text on cream. Use gold-deep `#8A5A2B`.
- **Fonts:** Newsreader for display and body; IBM Plex Mono for labels, token ids, traces and captions.
- **Theme storage:** `localStorage` key `"theme"`, values `"dark"` and `"light"` (kept from the old site). Night mode = class `dark` on `<html>`.
- **Honesty:**
  - Every number has a recorded `source`.
  - Captions never claim a model ran.
  - Never invent project details or metrics.
  - Never show a phone number.
  - Client names only where the spec says Krishna approved.
- **Contact details:** never write Krishna's email address literally into docs, tests or scripts. The only place it lives is `site.email`.
- **Reduced motion:** no movement. Things appear instantly, headlines show whole and the theme swaps instantly.
- **No LLM calls, no API keys, no analytics.**
- **SSR safety:**
  - No `window`, `document`, `localStorage`, `matchMedia`, `Math.random()` or `Date.now()` during render. Use effects only.
  - Decorative randomness is a deterministic hash of indexes.

## Review Focus

1. **A returning night-mode visitor opening any prerendered page:** no flash of the day look, and no React hydration warnings. Owned by Task 7 (hydration test).
2. **A crawler or a browser without JavaScript:** every page's HTML holds the real text (headline, nav, content). Animated items are hidden only when `<html>` has the `js` class. Owned by Task 7 (SSR output test) and Task 9 (headline markup test).
3. **Old links:**
   - `/posts/<old title id>` with spaces, colons and curly quotes, URL-encoded, lands on the new post.
   - A Medium id goes to Medium.
   - `/projects` → `/work`, `/posts` → `/writing`.
   - Owned by Task 3 (map) and Task 5 (routes).
4. **Unknown or brief project slugs and unknown post slugs:** these show the "Hallucination detected." page and are never prerendered. Production serves `404.html` with status 404. Owned by Task 5 (routes) and Task 7 (route list, static server).
5. **A 360 px wide phone:** no horizontal scrolling on Home, Work, About and a post, even with the token headline at its longest band. Owned by Task 12 (browser check).

## File Structure

```
index.html                         template: theme-init script, <!--app-head-->, <!--app-html-->
vite.config.ts                     + vitest config
vercel.json                        redirects + /posts/* → /spa.html
scripts/
  tokenize-headlines.mjs           writes src/content/generated/headline-tokens.json (run locally, output committed)
  prerender.mjs                    writes dist/**/index.html, 404.html, spa.html, sitemap.xml, robots.txt, llms.txt, rss.xml
  check-dist.mjs                   asserts every prerendered file is complete
  serve-dist.mjs                   local static server that mirrors the Vercel rules
  make-portrait-images.py          one-off: portrait AVIF/WebP/JPEG sizes
design-assets/                     sources that must not deploy (portrait PNG; headshot/ is gitignored)
src/
  main.tsx                         client entry (hydrate or render)
  entry-server.tsx                 render(url) for prerendering
  App.tsx                          providers + useRoutes(routes); no Router inside
  routes.tsx                       the RouteObject[]
  test/setup.ts                    jest-dom, DOM stubs, cleanup
  lib/slug.ts · lib/motion.ts
  content/schema.ts · site.ts · profile.ts · projects.ts · posts.ts · hero.ts
  content/generated/headline-tokens.json
  theme/ThemeProvider.tsx
  seo/Seo.tsx · seo/jsonld.ts
  prerender/routes.ts · prerender/feeds.ts
  components/site/  Layout · SiteHeader · MobileMenu · SiteFooter · ThemeToggle · Ambient
  components/home/  Hero · TemperatureControl · TokenHeadline · DetectionPortrait · ProofStrip
  components/posts/ (kept; PostCard link updated)
  pages/  Home · Work · CaseStudy · Lab · Writing · Post · About · Contact · NotFound · LegacyPostRedirect
```

Deleted:
- `src/components/{Navbar,HeroSection,ExperienceSection,ProjectsSection,ProjectCard,FindMeSection,ConnectSection,Footer,ThemeToggle,NavLink}.tsx`
- `src/pages/{Index,Projects,Posts,PostDetail}.tsx`
- `src/data/projects.ts`
- `public/robots.txt`, which is now generated

`src/data/posts.ts` moves to `src/content/posts.ts`.

Tests sit next to their modules as `*.test.ts(x)`.

---

### Task 1: Branch, test tooling, site and profile content

**Files:**
- Create: `src/test/setup.ts`, `src/content/schema.ts`, `src/content/site.ts`, `src/content/profile.ts`, `src/content/profile.test.ts`
- Modify: `vite.config.ts`, `package.json`, `.gitignore`
- Move: `public/images/headshot/` → `design-assets/headshot/` (gitignored); `public/images/krishna-portrait.png` → `design-assets/krishna-portrait.png`

**Interfaces:**
- Produces:
  - `site: { url: string; name: string; homeTitle: string; email: string; resumeUrl: string; socials: { label: 'LinkedIn'|'GitHub'|'X'|'Medium'|'Instagram'; href: string }[] }`
  - `profile: Profile`
  - From `schema.ts`, the types `Profile`, `ProofStat`, `Experience`, `Education` and `ProfileSchema`, where:
    - `ProofStat = { prefix?: string; value: number; suffix: string; label: string; source: string; href?: string }`
    - `Experience = { role: string; org: string; place: string; start: string; end: string | null; points: string[] }`, with `start`/`end` as `YYYY-MM`

- [ ] **Step 1: Move the non-site images.** Stay on `main`. Run `mkdir -p design-assets && mv public/images/krishna-portrait.png design-assets/ && mv public/images/headshot design-assets/headshot` (both are untracked, so plain `mv`). Add `design-assets/headshot/` to `.gitignore`.
- [ ] **Step 2: Install the test tooling.** Run `npm install -D vitest@^3.2 jsdom@^26 @testing-library/react@^16 @testing-library/dom@^10 @testing-library/jest-dom@^6 @testing-library/user-event@^14`.
  - Add the scripts `"test": "vitest run"` and `"test:watch": "vitest"`.
  - In `vite.config.ts`, add `/// <reference types="vitest/config" />` and `test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], css: false }`.
  - `src/test/setup.ts` does three things:
    - imports `@testing-library/jest-dom/vitest`
    - when `typeof window !== 'undefined'`, stubs `window.matchMedia` (returns `matches:false` unless a test overrides it) and `IntersectionObserver` (calls back with `isIntersecting: true` on `observe`)
    - `afterEach`: `cleanup()`, `localStorage.clear()`, `document.documentElement.className = ''`
- [ ] **Step 3: Write the failing test** in `src/content/profile.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { profile } from './profile';
import { site } from './site';
import { ProfileSchema } from './schema';

const PHONE = /\+91|\b\d{5}\s?\d{5}\b/;

describe('profile', () => {
  it('matches the schema', () => expect(() => ProfileSchema.parse(profile)).not.toThrow());
  it('uses the confirmed titles and dates', () => {
    const sb = profile.experience.find((e) => e.org === 'Sparkbeta Tech');
    expect(sb).toMatchObject({ role: 'Artificial Intelligence Engineer', start: '2026-01', end: '2026-12' });
    const fl = profile.experience.find((e) => e.role === 'Freelance AI & Data Engineer');
    expect(fl).toMatchObject({ start: '2025-06', end: null });
    expect(profile.education[0]).toMatchObject({ grade: 'CGPA 9.03/10', start: '2022', end: '2026' });
  });
  it('has four proof numbers, each with a source', () => {
    expect(profile.proof.map((p) => `${p.prefix ?? ''}${p.value}${p.suffix}`)).toEqual(['10+', '20–40 h', 'up to 60%', '95%+']);
    profile.proof.forEach((p) => expect(p.source).not.toBe(''));
    expect(profile.proof[3].href).toBe('/work/traffic-sign-detection');
  });
  it('never contains a phone number', () => expect(JSON.stringify({ profile, site })).not.toMatch(PHONE));
  it('uses the live origin and a mailbox address', () => {
    expect(site.url).toBe('https://krishnadabhi.vercel.app');
    expect(site.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
  });
});
```

- [ ] **Step 4: Run it to confirm it fails.** `npx vitest run src/content/profile.test.ts` fails with "Failed to resolve import ./profile".
- [ ] **Step 5: Implement `schema.ts`, `site.ts` and `profile.ts`** with these exact values.
  - **`site`:**
    - `url` `https://krishnadabhi.vercel.app`, `name` `Krishna Dabhi`, `homeTitle` `Krishna Dabhi — AI Engineer (LLMs, RAG & automation)`
    - `email`: copy the address from the `mailto:` link in the old `src/components/ConnectSection.tsx`
    - `resumeUrl`: the current Drive link from the old Navbar
    - `socials`: LinkedIn `https://www.linkedin.com/in/krishna-dabhi-b35259251/`, GitHub `https://github.com/krishnadabhi5`, X `https://x.com/KrishnaDabhi59`, Medium `https://medium.com/@krishnadabhi59`, Instagram `https://www.instagram.com/ai.r.aa/`
  - **`profile` basics:**
    - `title` `AI Engineer`, `tagline` `Generative AI, LLMs, RAG & workflow automation`
    - `location` `Surat, Gujarat, India`, `timezone` `IST (UTC+5:30)`
  - **`availability`:**
    - `eyebrow` `Open to remote roles · freelance · contract`
    - `summary` `Open to remote full-time roles, freelance projects and contract work.`
    - `open` `['Remote full-time roles','Freelance projects','Contract work']`
  - **`bio`:**
    - `I'm an AI engineer in Surat, India. I build LLM-powered apps, RAG chatbots, AI agents and workflow automation.`
    - `I've delivered 10+ solutions for startups and businesses across the US, Canada and Europe, and spent 2026 as an Artificial Intelligence Engineer at Sparkbeta Tech.`
  - **`experience`:**
    - Freelance (place `Remote · clients in the US, Canada and Europe`): the four résumé bullets, verbatim.
    - Sparkbeta (place `Surat, Gujarat, India · full-time, on-site`): the two résumé bullets, plus:
      - `Helped build an admin chatbot and a user chatbot for a real-estate company in Thailand.`
      - `Built blog, lead-generation and outreach automations.`
      - `Integrated an AI face-swap model into a Flutter app.`
  - **`education`:** `B.Tech, Artificial Intelligence & Data Science` · `Sarvajanik College of Engineering & Technology (SCET), Surat` · 2022–2026.
  - **From the résumé:** skills (three groups, verbatim), the eight certifications (verbatim) and the three languages.
  - **`proof`:**
    - `{value:10,suffix:'+',label:'AI & automation solutions delivered',source:'résumé'}`
    - `{prefix:'20–',value:40,suffix:' h',label:'of manual work saved for clients every week',source:'résumé'}`
    - `{prefix:'up to ',value:60,suffix:'%',label:'less support workload with RAG chatbots',source:'résumé'}`
    - `{value:95,suffix:'%+',label:'mAP on 43 traffic-sign classes, at 30+ FPS',source:'résumé',href:'/work/traffic-sign-detection'}`
  - `profile` is exported as `ProfileSchema.parse({...})`, so a bad edit fails at import.
- [ ] **Step 6: Run it to confirm it passes.** `npx vitest run src/content/profile.test.ts` shows 5 passed.
- [ ] **Step 7: Commit.** `git add -A .gitignore package.json package-lock.json vite.config.ts src/test src/content design-assets/krishna-portrait.png docs && git commit -m "Add test tooling and typed site/profile content"`

### Task 2: Projects content

**Files:**
- Create: `src/content/projects.ts`, `src/content/projects.test.ts`
- Modify: `src/content/schema.ts`
- Delete: `src/data/projects.ts`

**Interfaces:**
- Consumes: `schema.ts` from Task 1.
- Produces:
  - Types `Project`, `Area`, `Kind`
  - `projects: Project[]`
  - `getProject(slug: string): Project | undefined`
  - `getFeaturedProjects(): Project[]` (featured, by `order`)
  - `getProjectGroups(): { kind: Kind; label: string; projects: Project[] }[]`, with labels `Client work`, `Sparkbeta Tech`, `College & personal`, in that order
  - `AREA_LABELS: Record<Area, string>`
- Fields of `Project`:
  - `slug` (kebab-case), `title`, `kind: 'client'|'sparkbeta'|'personal'`, `context?`
  - `client?: { name?: string; url?: string; shown: boolean; descriptor: string }`
  - `role?`, `period?`, `areas: Area[]` (≥1), `tags: string[]`, `summary` (≥20 chars)
  - `status: 'full'|'brief'`, `featured: boolean`, `order: number`
  - `metrics: { value: string; label: string; source: string }[]`, `stack: string[]`, `links: { live?: string; demo?: string; repo?: string }`
  - `body?: { problem: string; built: string; result: string }`
  - A refinement requires `body` when `status==='full'` and forbids it when `status==='brief'`.
- `Area`, with its `AREA_LABELS`:
  - `rag-chatbots` → RAG & chatbots
  - `automation` → Automation
  - `search-visibility` → Search visibility
  - `vision-generative` → Vision & generative
  - `data-analytics` → Data & analytics
  - `llm-apps` → LLM apps

- [ ] **Step 1: Write the failing test** in `src/content/projects.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { projects, getProject, getFeaturedProjects, getProjectGroups } from './projects';

describe('projects', () => {
  it('has twelve projects with unique kebab-case slugs', () => {
    expect(projects).toHaveLength(12);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(12);
    projects.forEach((p) => expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/));
  });
  it('gives every metric a source', () => projects.flatMap((p) => p.metrics).forEach((m) => expect(m.source).not.toBe('')));
  it('keeps brief projects without a case study', () =>
    projects.filter((p) => p.status === 'brief').forEach((p) => expect(p.body).toBeUndefined()));
  it('has no placeholder text in full case studies', () =>
    projects.filter((p) => p.status === 'full').forEach((p) => expect(JSON.stringify(p)).not.toMatch(/\b(TODO|TBD|lorem|placeholder)\b/i)));
  it('uses the résumé numbers for traffic signs', () =>
    expect(getProject('traffic-sign-detection')!.metrics.map((m) => m.value)).toEqual(['95%+', '30+ FPS']));
  it('describes the review tool as a draft the customer posts', () => {
    const p = getProject('review-draft-assistant')!;
    expect(p.summary).toMatch(/draft/i);
    expect(p.summary).toMatch(/posts it themselves/i);
  });
  it('presents PropertyLoop as a take-home task with no public data', () => {
    const p = getProject('propertyloop-fund-data-chatbot')!;
    expect(p.kind).toBe('personal');
    expect(p.context).toMatch(/take-home/i);
    expect(p.links).toEqual({});
  });
  it('features the four Home picks in order', () =>
    expect(getFeaturedProjects().map((p) => p.slug)).toEqual([
      'strategic-layer-ai-search', 'thai-real-estate-chatbots', 'propertyloop-fund-data-chatbot', 'traffic-sign-detection',
    ]));
  it('groups by kind in the agreed order', () =>
    expect(getProjectGroups().map((g) => g.label)).toEqual(['Client work', 'Sparkbeta Tech', 'College & personal']));
});
```

- [ ] **Step 2: Run it to confirm it fails.** `npx vitest run src/content/projects.test.ts` fails with "Failed to resolve import ./projects".
- [ ] **Step 3: Implement `projects.ts` with these entries, in this order.** Where a full entry says "old", copy `problem`/`approach`/`result` from the old `src/data/projects.ts` into `problem`/`built`/`result`, along with its links and tech stack. Then apply the fixes listed.

| order | slug | title | kind | status | areas | featured | notes (exact facts; nothing else) |
|---|---|---|---|---|---|---|---|
| 1 | `strategic-layer-ai-search` | SEO, AEO & GEO for Strategic Layer | client | brief | search-visibility | ✓ | client `{name:'Strategic Layer',url:'https://strategiclayer.com',shown:true,descriptor:"Rick Winde's company"}`; period `Latest client`; summary `Search, answer-engine and generative-engine optimisation (SEO, AEO and GEO) for strategiclayer.com, Rick Winde's company website.` |
| 2 | `thai-real-estate-chatbots` | Admin and user chatbots for a Thai real-estate company | sparkbeta | brief | rag-chatbots | ✓ | client `{shown:false,descriptor:'a real-estate company in Thailand'}`; role `Artificial Intelligence Engineer, Sparkbeta Tech`; period `2026`; summary `Helped build two AI chatbots for a real-estate company in Thailand: one for the company's admins and one for its users.` |
| 3 | `propertyloop-fund-data-chatbot` | Fund-data chatbot for PropertyLoop | personal | full | rag-chatbots | ✓ | context `Take-home task in PropertyLoop's hiring process, January 2026`; client `{name:'PropertyLoop',url:'https://www.propertyloop.co.uk',shown:true,descriptor:'a UK real-estate company'}`; period `Jan 2026`; summary `A chatbot that answers questions about fund holdings and trades from two CSV files, and says "Sorry, cannot find the answer" instead of guessing.`; stack `Python, pandas, Gradio, OpenAI (optional)`; metrics `{value:'20+',label:'question types handled',source:'submission email, 20 Jan 2026'}`, `{value:'24 h',label:'from brief to notebook and demo',source:'email thread, 19–20 Jan 2026'}`; body: problem `Answer questions about a set of funds using only two files, holdings and trades, and refuse rather than guess when the answer isn't in them.`, built `A rule-based engine (pandas plus pattern matching) that classifies each question into one of 20+ types and computes the answer from the data, with an optional OpenAI path and a Gradio interface.`, result `It handled every example question in the brief and returned "Sorry, cannot find the answer" for anything outside the data. All test cases passed, and the notebook and a recorded demo were delivered within 24 hours.`; links `{}` (the Loom link waits for Krishna) |
| 4 | `traffic-sign-detection` | Traffic-sign detection with YOLOv8 | personal | full | vision-generative | ✓ | old, but: summary `Trained YOLOv8 on the GTSRB benchmark (~50,000 images, 43 classes) for real-time traffic-sign detection.`; metrics `{value:'95%+',label:'mAP on 43 classes',source:'résumé'}`, `{value:'30+ FPS',label:'inference speed',source:'résumé'}`; result `95%+ mAP across 43 classes, with inference at over 30 FPS.` |
| 5 | `ai-trip-planner` | AI trip planner for a travel agency | client | brief | llm-apps | | client `{shown:false,descriptor:'a travel agency'}`; summary `An AI trip-planning tool built for a travel agency.` |
| 6 | `growth-automations` | Blog, lead-generation and outreach automations | sparkbeta | brief | automation | | role as row 2; summary `Automations at Sparkbeta Tech for blog publishing, lead generation and outreach.` |
| 7 | `flutter-face-swap` | AI face swap in a Flutter app | sparkbeta | brief | vision-generative | | role as row 2; summary `Integrated an AI face-swap model into a Flutter mobile app.` |
| 8 | `review-draft-assistant` | AI review-draft assistant | personal | full | llm-apps | | old links/stack; summary `Drafts a review from a real customer's own input. The customer approves the draft and posts it themselves.`; problem `Many small businesses get few reviews, because writing one takes effort even for happy customers.`; built `A deployed web tool that turns a customer's own input into a natural, varied draft review for them to check. It runs on my own text-generation model, trained on 10,000+ restaurant reviews, with no LLM APIs.`; result old (`reduced manual review writing time by over 80%`), with metric `{value:'80%+',label:'less time spent writing reviews',source:'old site'}` |
| 9 | `music-recommender` | Hybrid music recommender | personal | full | data-analytics | | old; metric `{value:'40%',label:'more relevant than the baseline',source:'old site'}` |
| 10 | `spotify-power-bi-dashboard` | Spotify analytics dashboard (Power BI) | personal | full | data-analytics | | old; summary `A Power BI and DAX dashboard analysing 10,000+ Spotify tracks for trends and listener behaviour.`; metric `{value:'10,000+',label:'tracks analysed',source:'résumé'}` |
| 11 | `dsa-instructor-chatbot` | DSA instructor chatbot | personal | full | llm-apps | | old; result `95% satisfaction in beta testing.`; metric `{value:'95%',label:'satisfaction in beta testing',source:'old site'}` |
| 12 | `job-hunt-automation` | Job-hunt automation (n8n) | personal | full | automation | | old; metrics `{value:'~90%',label:'less manual tracking',source:'résumé'}`, `{value:'500+',label:'job postings processed a month',source:'old site'}` |

  Then delete `src/data/projects.ts`.
- [ ] **Step 4: Run it to confirm it passes.** `npx vitest run src/content/projects.test.ts` shows 9 passed.
- [ ] **Step 5: Commit.** `git add -A src/content src/data && git commit -m "Add validated project content with honest framing"`

### Task 3: Posts: slugs and the legacy-link map

**Files:**
- Create: `src/lib/slug.ts`, `src/lib/slug.test.ts`, `src/content/posts.test.ts`
- Move: `src/data/posts.ts` → `src/content/posts.ts` (with `git mv`, then append functions)

**Interfaces:**
- Produces:
  - `slugify(input: string): string`
  - `SitePost = Post & { slug: string; isExternal: boolean }`
  - `getPosts(): SitePost[]` (newest first)
  - `getLocalPosts(): SitePost[]`
  - `getPost(slug: string): SitePost | undefined` (local posts only)
  - `LegacyTarget = { kind: 'local'; slug: string } | { kind: 'external'; url: string }`
  - `legacyPostTarget(oldId: string): LegacyTarget | null`
  - `posts` (the raw array) and `allTags`, both unchanged

- [ ] **Step 1: Write the failing tests:**

```ts
// src/lib/slug.test.ts
import { it, expect } from 'vitest';
import { slugify } from './slug';
it('makes readable slugs', () => {
  expect(slugify('ETL Pipeline Best Practices: Lessons From Building Real Pipelines')).toBe('etl-pipeline-best-practices-lessons-from-building-real-pipelines');
  expect(slugify('How I Stopped Drowning in “Little Tasks” (Thanks to viaSocket)')).toBe('how-i-stopped-drowning-in-little-tasks-thanks-to-viasocket');
  expect(slugify('Let’s talk about NLP')).toBe('lets-talk-about-nlp');
  expect(slugify('  Ünïcode — dashes  ')).toBe('unicode-dashes');
});

// src/content/posts.test.ts
import { it, expect } from 'vitest';
import { posts, getPosts, getPost, legacyPostTarget } from './posts';
import { slugify } from '@/lib/slug';
it('gives every post a unique slug', () => expect(new Set(getPosts().map((p) => p.slug)).size).toBe(posts.length));
it('lists newest first', () => { const d = getPosts().map((p) => p.date); expect([...d].sort().reverse()).toEqual(d); });
it('serves only local posts by slug', () => {
  expect(getPost('etl-pipeline-best-practices-lessons-from-building-real-pipelines')?.isExternal).toBe(false);
  expect(getPost(slugify('Let’s talk about NLP'))).toBeUndefined();
});
it('maps every old id to its new home', () => posts.forEach((p) =>
  expect(legacyPostTarget(p.id)).toEqual(p.externalUrl ? { kind: 'external', url: p.externalUrl } : { kind: 'local', slug: slugify(p.title) })));
it('rejects unknown ids', () => expect(legacyPostTarget('nope')).toBeNull());
```

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/lib/slug.test.ts src/content/posts.test.ts` fails with "Failed to resolve import".
- [ ] **Step 3: Implement `slugify`:** NFKD-normalise, strip combining marks, lowercase, delete `'` and `’`, replace runs of anything other than `a-z0-9` with `-`, and trim the `-`. Then `git mv src/data/posts.ts src/content/posts.ts` and add the functions; each slug is `slugify(title)`.
- [ ] **Step 4: Fix imports and run the tests to confirm they pass.** Run `grep -rl "@/data/posts" src` and point each hit at `@/content/posts`. Then `npx vitest run src/lib src/content` shows all passed.
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Give posts slugs and map legacy post URLs"`

### Task 4: Theme: tokens, fonts, no-flash script, provider and toggle

**Files:**
- Create:
  - `src/lib/motion.ts`
  - `src/theme/ThemeProvider.tsx`, `src/theme/ThemeProvider.test.tsx`
  - `src/theme/theme-init.test.ts`
  - `src/components/site/ThemeToggle.tsx`
- Modify: `index.html`, `src/index.css`, `tailwind.config.ts`, `package.json`

**Interfaces:**
- Produces:
  - `prefersReducedMotion(): boolean` (`false` when `window` is undefined)
  - `Theme = 'day' | 'night'`
  - `ThemeProvider({ children })`
  - `useTheme(): { theme: Theme; toggleTheme(origin?: { x: number; y: number }): void }`
  - `ThemeToggle()`: a button with the accessible name `Switch between day and night mode` that shows lucide `Moon` by day and `Sun` by night. The icon is switched with CSS on `.dark`, so the server and client markup are identical.

- [ ] **Step 1: Write the failing tests:**

```ts
// src/theme/theme-init.test.ts
import { it, expect, vi } from 'vitest';
import fs from 'node:fs';
const script = fs.readFileSync('index.html', 'utf8').match(/<script id="theme-init">([\s\S]*?)<\/script>/)![1];
function run(stored: string | null, prefersDark: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: prefersDark && q.includes('dark') }));
  if (stored) localStorage.setItem('theme', stored);
  new Function(script)();
  return document.documentElement;
}
it('honours a stored night choice', () => expect(run('dark', false).classList.contains('dark')).toBe(true));
it('honours a stored day choice over the system', () => expect(run('light', true).classList.contains('dark')).toBe(false));
it('follows the system when nothing is stored', () => expect(run(null, true).classList.contains('dark')).toBe(true));
it('marks JavaScript as available and sets color-scheme', () => {
  const el = run(null, false);
  expect(el.classList.contains('js')).toBe(true);
  expect(el.style.colorScheme).toBe('light');
});

// src/theme/ThemeProvider.test.tsx
import { it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from './ThemeProvider';
import { ThemeToggle } from '@/components/site/ThemeToggle';
const setup = (reduce: boolean) => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce') }));
  const vt = vi.fn((cb: () => void) => { cb(); return { ready: Promise.resolve(), finished: Promise.resolve() }; });
  Object.assign(document, { startViewTransition: vt });
  render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
  return vt;
};
it('flips to night, saves it and sets color-scheme', async () => {
  setup(false);
  await userEvent.click(screen.getByRole('button', { name: 'Switch between day and night mode' }));
  expect(document.documentElement.classList.contains('dark')).toBe(true);
  expect(localStorage.getItem('theme')).toBe('dark');
  expect(document.documentElement.style.colorScheme).toBe('dark');
});
it('uses a circular view transition when motion is allowed', async () => {
  const vt = setup(false);
  await userEvent.click(screen.getByRole('button'));
  expect(vt).toHaveBeenCalledTimes(1);
});
it('swaps instantly with reduced motion', async () => {
  const vt = setup(true);
  await userEvent.click(screen.getByRole('button'));
  expect(vt).not.toHaveBeenCalled();
  expect(document.documentElement.classList.contains('dark')).toBe(true);
});
```

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/theme` fails: there's no `theme-init` script and no module.
- [ ] **Step 3: Add the inline script to `index.html`** as the first child of `<head>`, as `<script id="theme-init">…</script>`. It:
  - adds `js` to `<html>`
  - inside a `try`, reads `localStorage.theme` and sets night when the value is `'dark'`, or when it isn't `'light'` and `matchMedia('(prefers-color-scheme: dark)')` matches
  - toggles the `dark` class and sets `style.colorScheme`
- [ ] **Step 4: Implement `ThemeProvider` and `ThemeToggle`.**
  - The initial `theme` comes from `document.documentElement.classList` in an effect; on the server it's `'day'`.
  - `toggleTheme(origin)` applies the class and `colorScheme`, saves `'dark'`/`'light'`, and animates when `document.startViewTransition` exists and motion isn't reduced. The animation:
    - adds class `vt` to `<html>`, runs the swap inside `startViewTransition`
    - on `ready`, animates `clipPath` on `::view-transition-new(root)` from `circle(0px at x y)` to the farthest-corner radius, over 900 ms with `cubic-bezier(.65,0,.35,1)`
    - removes `vt` on `finished`
  - The default origin is the toggle's centre. The click passes `clientX`/`clientY`, or `undefined` when they're 0 (keyboard).
- [ ] **Step 5: Tokens and fonts.**
  - `npm install @fontsource/ibm-plex-mono@^5`.
  - Remove the Merriweather and Inter imports from `index.css` and uninstall both packages.
  - Import Plex Mono 400/500/600.
  - Replace the `:root`/`.dark` shadcn values (HSL triplets):

| var | day | night |
|---|---|---|
| `--background` | `37 41% 91%` (cream) | `19 44% 7%` (#1A0F0A) |
| `--foreground`, `--card-foreground`, `--popover-foreground` | `21 44% 8%` (espresso) | `37 41% 91%` (cream) |
| `--card`, `--popover`, `--muted`, `--secondary`, `--accent` | `37 33% 86%` (cream-2) | `21 43% 10%` (#26170F) |
| `--primary`, `--ring` | `18 43% 27%` (coffee) | `28 55% 67%` (gold) |
| `--primary-foreground` | `37 62% 96%` (sun) | `19 44% 7%` |
| `--muted-foreground`, `--secondary-foreground`, `--accent-foreground`, `--text-secondary` | `29 22% 35%` (#6E5A47) | `34 23% 67%` (#BFAE98) |
| `--border`, `--input` | `29 24% 80%` (#D8CBBF) | `26 24% 19%` (#3B2E24) |

  - Add the mockup's custom vars:
    - `--line` `rgba(98,57,39,.18)` / `rgba(233,207,170,.16)`
    - `--gold-ui` `#8A5A2B` / `#D9A87C`
    - `--emph` `#623927` / `#D9A87C`
    - `--box` `#8A5A2B` / `#D9A87C`
    - `--tag-ink` `#FBF6EE` / `#1A0F0A`
    - `--beam` `rgba(255,251,244,.75)` / `rgba(217,168,124,.10)`
    - `--tk1` `217 168 124` / `217 168 124`; `--tk2` `198 180 156` / `160 100 70`; `--tk3` `122 74 51` / `242 235 224`
    - `--tk-mul` `1` / `.68`
  - In Tailwind, add `fontFamily.mono: ['"IBM Plex Mono"','ui-monospace','"Cascadia Mono"','monospace']` and the palette colors under `colors.kd` (espresso, coffee, gold, goldDeep, cream, sun).
  - Add these CSS rules:
    - `::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }`
    - `.vt *, .vt *::before, .vt *::after { transition: none !important; }`
    - `.dark .theme-icon-moon, html:not(.dark) .theme-icon-sun { display: none; }`
- [ ] **Step 6: Run the tests to confirm they pass.** `npx vitest run src/theme` shows 7 passed.
- [ ] **Step 7: Commit.** `git add -A index.html src package.json package-lock.json tailwind.config.ts && git commit -m "Add day/night theme with no-flash init and circular reveal"`

### Task 5: Layout shell, routes and first-version pages

**Files:**
- Create:
  - `src/routes.tsx`, `src/routes.test.tsx`
  - `src/components/site/{Layout,SiteHeader,MobileMenu,SiteFooter,Ambient}.tsx`
  - `src/pages/{Home,Work,CaseStudy,Lab,Writing,Post,About,Contact,NotFound,LegacyPostRedirect}.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`, `src/components/posts/PostCard.tsx` (link → `/writing/${post.slug}`)
- Delete: the old components and pages listed in File Structure

**Interfaces:**
- Consumes: the content functions from Tasks 1–3, `ThemeProvider`/`ThemeToggle` from Task 4.
- Produces:
  - `routes: RouteObject[]`: one `Layout` parent with these children:
    - index → Home; `work`; `work/:slug`; `lab`; `writing`; `writing/:slug`; `about`; `contact`
    - `posts/:id` → LegacyPostRedirect
    - `projects` → `<Navigate to="/work" replace/>`; `posts` → `<Navigate to="/writing" replace/>`
    - `*` → NotFound
  - `App()`: `<ThemeProvider>{useRoutes(routes)}</ThemeProvider>` plus the Sonner `<Toaster/>`. It contains no Router and no HelmetProvider; the entries add those.
- Page content in this plan (later plans restyle):
  - **Home:** placeholder `<h1>` until Task 9.
  - **Work:** h1 `Work` and the `getProjectGroups()` lists. Each item shows title, summary and area labels, and links to `/work/:slug` only when `status==='full'`.
  - **CaseStudy:** h1 = title; the context/client/period line; summary; problem / what I built / result; metrics with sources; stack; links. A brief or unknown slug renders `<NotFound/>`.
  - **Lab:** h1 `Lab` and `Small things that run in your browser. The first demos are on their way.`
  - **Writing:** h1 `Writing`, the existing search, tag filter and PostCard grid over `getPosts()`.
  - **Post:** the old PostDetail markdown/KaTeX article for `getPost(slug)`, otherwise `<NotFound/>`.
  - **About:** h1 `About`, the bio, an `<section id="experience">` timeline from experience + education, skills, certifications, languages, and a résumé link.
  - **Contact:** h1 `Contact`, `availability.summary`, a mailto link to `site.email` and the socials.
  - **NotFound:** h1 `Hallucination detected.`, the line `This page doesn't exist; the model made it up.` and a link home.
  - **LegacyPostRedirect:** uses `legacyPostTarget(useParams().id)`:
    - local → `<Navigate replace>` to `/writing/:slug`
    - external → `window.location.replace(url)` in an effect, plus a fallback link
    - null → `<NotFound/>`
- Header and footer:
  - **Header:**
    - skip link `Skip to content` → `#main`
    - brand link `/` with the text `Krishna Dabhi` and a small mono `AI Engineer`
    - nav `Work · Lab · Writing · About · Contact` using NavLink, which sets `aria-current="page"`
    - an `Available` pulse dot with `title={availability.summary}`, and `ThemeToggle`
    - below `md`, a menu button named `Open menu` opens the shadcn `Sheet` with the same links
    - the header is sticky and gains a soft blurred background once the page scrolls past 8 px (scroll listener in an effect)
    - there is no "Ask Krishna" button yet; plan 3 adds it with the palette
  - **Footer:** `Baibai ✌️`, a mailto link to `site.email`, the five socials, a `Résumé` link and `© {year} Krishna Dabhi`.
  - **`Ambient`:** an `aria-hidden` layer with the beams by day, the warm glow by night and the grain (port from mockup v4). Animation is `none` under `prefers-reduced-motion`.

- [ ] **Step 1: Write the failing test** in `src/routes.test.tsx`:

```tsx
import { it, expect, describe } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, useLocation } from 'react-router-dom';
import App from './App';

const Where = () => <output data-testid="where">{useLocation().pathname}</output>;
const at = (path: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[path]}><App /><Where /></MemoryRouter></HelmetProvider>);
const h1 = () => screen.getByRole('heading', { level: 1 });

describe('routes', () => {
  it.each([
    ['/work', 'Work'], ['/lab', 'Lab'], ['/writing', 'Writing'], ['/about', 'About'], ['/contact', 'Contact'],
    ['/work/traffic-sign-detection', 'Traffic-sign detection with YOLOv8'],
    ['/writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines', 'ETL Pipeline Best Practices: Lessons From Building Real Pipelines'],
  ])('%s shows its page', (path, name) => { at(path); expect(h1()).toHaveTextContent(name); });
  it.each(['/nope', '/work/ai-trip-planner', '/work/not-a-project', '/writing/not-a-post'])('%s is a hallucination', (path) => {
    at(path); expect(h1()).toHaveTextContent('Hallucination detected.');
  });
  it('redirects /projects to /work', () => {
    at('/projects'); expect(screen.getByTestId('where')).toHaveTextContent('/work');
  });
  it('sends an encoded old post id to its new slug', () => {
    at('/posts/' + encodeURIComponent('ETL Pipeline Best Practices: Lessons From Building Real Pipelines'));
    expect(screen.getByTestId('where')).toHaveTextContent('/writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines');
  });
  it('marks the current section in the nav', () => {
    at('/work');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/work', '/lab', '/writing', '/about', '/contact']);
  });
  it('opens and closes the mobile menu from the keyboard', async () => {
    at('/');
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('has a skip link and a footer without a phone number', () => {
    at('/');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', 'https://www.linkedin.com/in/krishna-dabhi-b35259251/');
    expect(footer.textContent).not.toMatch(/\+91|\b\d{5}\s?\d{5}\b/);
  });
});
```

- [ ] **Step 2: Run it to confirm it fails.** First `npm install react-helmet-async@^2`; Task 6 builds on it. Then `npx vitest run src/routes.test.tsx` fails because `App` still uses the old pages.
- [ ] **Step 3: Implement the routes, layout and pages described above.**
  - In `main.tsx`, wrap `<App/>` with `HelmetProvider` and `BrowserRouter`, and import `./index.css`. If `#root` has child nodes, use `hydrateRoot`; otherwise `createRoot().render`.
  - Delete the old files and remove `QueryClientProvider` and `TooltipProvider` from `App`.
- [ ] **Step 4: Run the tests to confirm they pass.** `npx vitest run` shows all passed, and `npx tsc -p tsconfig.app.json --noEmit` exits 0.
- [ ] **Step 5: Commit.** `git add -A src package.json package-lock.json && git commit -m "Add multi-page shell, routes and legacy redirects"`

### Task 6: SEO head and structured data

**Files:**
- Create: `src/seo/Seo.tsx`, `src/seo/jsonld.ts`, `src/seo/seo.test.tsx`
- Modify: every page in `src/pages/` (add `<Seo>`)

**Interfaces:**
- Produces:
  - `Seo(props: { title?: string; description: string; path: string; image?: string; type?: 'website'|'article'|'profile'; jsonLd?: object | object[]; noindex?: boolean })`. It emits:
    - title: `site.homeTitle` when `title` is absent, otherwise `${title} · Krishna Dabhi`
    - meta description, canonical `site.url + path`
    - `og:title/description/url/type/image` and `twitter:card=summary_large_image`
    - `robots noindex` when `noindex`
    - one `<script type="application/ld+json">` per object
    - the default image is `/images/portrait/portrait-864.jpg`, made absolute
  - JSON-LD builders:
    - `personJsonLd()`: Person, with name, `jobTitle:'AI Engineer'`, url, image, Surat/Gujarat/IN address, `sameAs` from `site.socials`, and `knowsAbout` from the first skills group; no `telephone`, no `email`
    - `websiteJsonLd()`
    - `profilePageJsonLd()`: `mainEntity` = Person
    - `blogPostingJsonLd(post: SitePost)`
    - `projectJsonLd(p: Project)`: CreativeWork, `creator` = Person, with url and keywords
- Page usage:
  - Home: `websiteJsonLd` + `personJsonLd`
  - About: `type='profile'` + `profilePageJsonLd`
  - Post: `type='article'` + BlogPosting
  - CaseStudy: CreativeWork
  - NotFound: `noindex`
- Descriptions:
  - **Home:** `Krishna Dabhi is an AI engineer in Surat, India, building LLM apps, RAG chatbots, AI agents and workflow automation. Open to remote roles, freelance and contract work.`
  - **Work:** `Client work, Sparkbeta Tech projects and personal projects by Krishna Dabhi: RAG chatbots, automation, AI search visibility, computer vision and data.`
  - **Lab:** `Small AI demos by Krishna Dabhi that run in your browser.`
  - **Writing:** `Notes and articles by Krishna Dabhi on AI, data engineering, automation and freelancing.`
  - **About:** `Experience, skills and certifications of Krishna Dabhi: freelance AI engineer since June 2025, Artificial Intelligence Engineer at Sparkbeta Tech, B.Tech in AI & Data Science (CGPA 9.03).`
  - **Contact:** `Hire Krishna Dabhi for a remote AI engineering role, a contract or a freelance project.`
  - **CaseStudy:** `project.summary`
  - **Post:** `post.excerpt`, or the first 155 characters of the content
  - **NotFound:** `This page doesn't exist.`

- [ ] **Step 1: Write the failing test** in `src/seo/seo.test.tsx`:

```tsx
// @vitest-environment node
import { it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import { Seo } from './Seo';
import { personJsonLd, blogPostingJsonLd } from './jsonld';
import { getPost } from '@/content/posts';

const head = (el: JSX.Element) => {
  const ctx: { helmet?: HelmetServerState } = {};
  renderToString(<HelmetProvider context={ctx}>{el}</HelmetProvider>);
  const h = ctx.helmet!;
  return h.title.toString() + h.meta.toString() + h.link.toString() + h.script.toString();
};
it('writes title, description, canonical and social tags', () => {
  const out = head(<Seo title="About" description="Desc." path="/about" />);
  expect(out).toContain('About · Krishna Dabhi</title>');
  expect(out).toContain('name="description" content="Desc."');
  expect(out).toContain('rel="canonical" href="https://krishnadabhi.vercel.app/about"');
  expect(out).toContain('property="og:image" content="https://krishnadabhi.vercel.app/images/portrait/portrait-864.jpg"');
});
it('uses the home title when no title is given, and can noindex', () => {
  expect(head(<Seo description="d" path="/" />)).toContain('Krishna Dabhi — AI Engineer (LLMs, RAG &amp; automation)</title>');
  expect(head(<Seo title="x" description="d" path="/x" noindex />)).toContain('content="noindex"');
});
it('builds a Person without contact numbers or email', () => {
  const p = personJsonLd() as Record<string, unknown>;
  expect(p).toMatchObject({ '@type': 'Person', name: 'Krishna Dabhi', jobTitle: 'AI Engineer' });
  expect(p.sameAs).toEqual(expect.arrayContaining(['https://github.com/krishnadabhi5', 'https://www.linkedin.com/in/krishna-dabhi-b35259251/']));
  expect(JSON.stringify(p)).not.toMatch(/telephone|email|\+91/);
});
it('builds BlogPosting with an absolute URL', () => {
  const post = getPost('etl-pipeline-best-practices-lessons-from-building-real-pipelines')!;
  expect(blogPostingJsonLd(post)).toMatchObject({ '@type': 'BlogPosting', datePublished: '2026-05-20',
    url: 'https://krishnadabhi.vercel.app/writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines' });
});
```

- [ ] **Step 2: Run it to confirm it fails.** `npx vitest run src/seo` fails with "Failed to resolve import ./Seo".
- [ ] **Step 3: Implement `Seo` and `jsonld`, and add `<Seo>` to every page** with the values above.
- [ ] **Step 4: Run the tests to confirm they pass.** `npx vitest run` shows all passed.
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Add per-page SEO tags and JSON-LD"`

### Task 7: Prerendering, Vercel rules and a local static server

**Files:**
- Create:
  - `src/entry-server.tsx`, `src/prerender/routes.ts`, `src/prerender/prerender.test.tsx`
  - `scripts/prerender.mjs`, `scripts/check-dist.mjs`, `scripts/serve-dist.mjs`
- Modify: `index.html` (remove the static title/meta/og tags; add `<!--app-head-->` in head and `<div id="root"><!--app-html--></div>`), `package.json`, `vercel.json`, `.gitignore` (`dist-ssr`)
- Delete: `public/robots.txt`

**Interfaces:**
- Consumes: `App`, `routes`, `projects` (filtered to `status === 'full'`), `getLocalPosts`, `Seo`.
- Produces:
  - `render(url: string): { html: string; head: string }` from `src/entry-server.tsx`. It sets `HelmetProvider.canUseDOM = false`, and `head` = the helmet title + meta + link + script.
  - `getPrerenderRoutes(): string[]`: `['/', '/work', '/lab', '/writing', '/about', '/contact']`, then `/work/{slug}` for each full project, then `/writing/{slug}` for each local post.
  - `entry-server.tsx` also re-exports `getPrerenderRoutes` and the Task 8 feed builders, so the scripts import a single bundle.
- Scripts:
  - `"build": "vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs && node scripts/check-dist.mjs"`
  - `"preview:static": "node scripts/serve-dist.mjs"`
- `vercel.json`:
  - `redirects`: `/projects`→`/work` and `/posts`→`/writing`, both `permanent: true`
  - `rewrites`: `/posts/:path*` → `/spa.html` only. The old catch-all SPA rewrite is removed, so unknown paths get `404.html`.
- `prerender.mjs`:
  - reads the `dist/index.html` template into memory
  - writes `dist/index.html` for `/` and `dist/<route>/index.html` for the others, filling `<!--app-head-->` and `<!--app-html-->`
  - writes `dist/404.html` from `render('/__missing__')`
  - writes `dist/spa.html` with the home `<Seo>` head, `noindex` and an empty root (the legacy fallback)
- `check-dist.mjs`:
  - for every route file and `404.html`: asserts one `<title>`, a description, a canonical URL, an `<h1` and a non-empty root
  - asserts `spa.html` has an empty root
  - asserts the feed files exist
  - prints `ok <file>` for each and exits 1 on the first failure
- `serve-dist.mjs` uses node:http on port 4173 and mirrors Vercel:
  - the 301 redirects
  - `/posts/*` → `spa.html`
  - a path → `dist/<path>/index.html` or the file itself
  - otherwise `404.html` with status 404

- [ ] **Step 1: Write the failing test** in `src/prerender/prerender.test.tsx`:

```tsx
import { it, expect, vi } from 'vitest';
import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { render } from '@/entry-server';
import { getPrerenderRoutes } from './routes';

it('lists each page once, with full projects and local posts only', () => {
  const r = getPrerenderRoutes();
  expect(r.slice(0, 6)).toEqual(['/', '/work', '/lab', '/writing', '/about', '/contact']);
  expect(r).toContain('/work/propertyloop-fund-data-chatbot');
  expect(r).not.toContain('/work/ai-trip-planner');
  expect(r.filter((x) => x.startsWith('/writing/'))).toHaveLength(8);
  expect(new Set(r).size).toBe(r.length);
});
it('renders real HTML and head tags for crawlers', () => {
  const { html, head } = render('/about');
  expect(html).toContain('Artificial Intelligence Engineer');
  expect(head).toContain('About · Krishna Dabhi</title>');
  expect(head).toContain('href="https://krishnadabhi.vercel.app/about"');
  expect(head).toContain('application/ld+json');
  expect(render('/').html).toMatch(/href="\/work"/);
});
it('hydrates a prerendered page in night mode without warnings', async () => {
  document.documentElement.classList.add('js', 'dark');
  const root = document.createElement('div');
  root.innerHTML = render('/about').html;
  document.body.append(root);
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
  await act(async () => { hydrateRoot(root, <HelmetProvider><MemoryRouter initialEntries={['/about']}><App /></MemoryRouter></HelmetProvider>); });
  expect(spy).not.toHaveBeenCalled();
});
```

- [ ] **Step 2: Run it to confirm it fails.** `npx vitest run src/prerender` fails with "Failed to resolve import @/entry-server".
- [ ] **Step 3: Implement `entry-server.tsx`, `routes.ts`, the three scripts, the `index.html` markers, `vercel.json` and the build script** as specified.
- [ ] **Step 4: Run the tests to confirm they pass.** `npx vitest run src/prerender` shows 3 passed.
- [ ] **Step 5: Run the build.** `npm run build` prints `ok` for every route file, `404.html` and `spa.html`, and exits 0.
- [ ] **Step 6: Check the static server.** Run `npm run preview:static` and, in another shell:
  - `curl -s -o /dev/null -w "%{http_code}" localhost:4173/about` prints `200`
  - `curl -s -o /dev/null -w "%{http_code}" localhost:4173/nope` prints `404`
  - `curl -s -o /dev/null -w "%{http_code}" localhost:4173/projects` prints `301`
- [ ] **Step 7: Commit.** `git add -A index.html vercel.json package.json .gitignore scripts src public && git commit -m "Prerender every route and mirror Vercel rules locally"`

### Task 8: sitemap, robots, llms.txt and RSS

**Files:**
- Create: `src/prerender/feeds.ts`, `src/prerender/feeds.test.ts`
- Modify: `src/entry-server.tsx` (re-export), `scripts/prerender.mjs` (write the files), `scripts/check-dist.mjs`

**Interfaces:**
- Produces:
  - `buildSitemap(routes: string[], lastmod: string): string`
  - `buildRobots(): string`
  - `buildLlmsTxt(): string`
  - `buildRss(): string`
  - `prerender.mjs` writes these as `sitemap.xml`, `robots.txt`, `llms.txt` and `rss.xml`, with `lastmod` = today's ISO date.

- [ ] **Step 1: Write the failing test** in `src/prerender/feeds.test.ts`:

```ts
import { it, expect } from 'vitest';
import { buildSitemap, buildRobots, buildLlmsTxt, buildRss } from './feeds';
import { getLocalPosts } from '@/content/posts';

it('lists absolute URLs in the sitemap', () => {
  const xml = buildSitemap(['/', '/about'], '2026-12-25');
  expect(xml).toContain('<loc>https://krishnadabhi.vercel.app/</loc>');
  expect(xml).toContain('<loc>https://krishnadabhi.vercel.app/about</loc>');
  expect(xml).toContain('<lastmod>2026-12-25</lastmod>');
});
it('allows every crawler and points to the sitemap', () =>
  expect(buildRobots()).toBe('User-agent: *\nAllow: /\n\nSitemap: https://krishnadabhi.vercel.app/sitemap.xml\n'));
it('summarises Krishna for AI crawlers', () => {
  const txt = buildLlmsTxt();
  expect(txt.startsWith('# Krishna Dabhi\n')).toBe(true);
  ['/work', '/about', '/contact', '/writing'].forEach((p) => expect(txt).toContain(`https://krishnadabhi.vercel.app${p}`));
  expect(txt).toContain('Fund-data chatbot for PropertyLoop');
  expect(txt).not.toMatch(/\+91|@/);
});
it('publishes every local post in RSS, escaped', () => {
  const rss = buildRss();
  expect(rss.match(/<item>/g)).toHaveLength(getLocalPosts().length);
  expect(rss).toContain('<link>https://krishnadabhi.vercel.app/writing/');
  expect(rss).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;|#)/);
});
```

- [ ] **Step 2: Run it to confirm it fails.** `npx vitest run src/prerender/feeds.test.ts` fails with "Failed to resolve import ./feeds".
- [ ] **Step 3: Implement the builders.**
  - `llms.txt` contains:
    - the title line
    - a `> ` summary: `AI engineer in Surat, India (IST): LLM apps, RAG chatbots, agents, workflow automation and AI search visibility (SEO, AEO, GEO). Open to remote roles, freelance projects and contract work.`
    - `## Pages`: Work, About, Writing and Contact, as absolute links with one line each
    - `## Selected work`: each full project as `- [title](url): summary`
  - RSS 2.0 has channel title `Krishna Dabhi · Writing`, and `pubDate` in RFC 822 format.
  - Wire the builders into `prerender.mjs` and `check-dist.mjs`.
- [ ] **Step 4: Run the tests and the build to confirm they pass.** `npx vitest run src/prerender` passes, and `npm run build` lists `ok sitemap.xml`, `ok robots.txt`, `ok llms.txt` and `ok rss.xml`.
- [ ] **Step 5: Commit.** `git add -A src scripts && git commit -m "Generate sitemap, robots, llms.txt and RSS"`

### Task 9: Home hero: real tokens and the temperature headline

**Files:**
- Create:
  - `src/content/hero.ts`, `src/content/hero.test.ts`
  - `scripts/tokenize-headlines.mjs`, `src/content/generated/headline-tokens.json`
  - `src/components/home/{TokenHeadline,TemperatureControl,Hero}.tsx`, `src/components/home/Hero.test.tsx`
- Modify: `package.json` (`npm install -D gpt-tokenizer@^3`; script `"tokens": "node scripts/tokenize-headlines.mjs"`), `src/index.css` (token styles), `src/pages/Home.tsx`, `src/routes.test.tsx`

**Interfaces:**
- Produces:
  - `HERO`:
    - `eyebrow: 'Open to remote roles · freelance · contract — Surat, India (IST)'`
    - `temperature: { min: 0, max: 1.3, step: 0.05, initial: 0.45 }`
    - `bands: { text: string; italic: string[] }[]`:
      - `AI Engineer — LLMs, RAG & workflow automation.` (none)
      - `I build AI that does the boring work.` (`boring`)
      - `Agents that read the PDFs, so your team doesn't.` (`PDFs`)
      - `I turn coffee into agents that run your Mondays.` (`coffee`)
    - `lede: 'AI engineer building LLM apps, RAG systems and workflow automation. 10+ solutions shipped for startups and businesses across the US, Canada and Europe.'`
    - `doors`:
      - `{kicker:'Hiring?', label:'See experience & résumé', href:'/about#experience', primary:true}`
      - `{kicker:'Have a project?', label:"Let's scope it together", href:'/contact?intent=project'}`
  - `bandOf(t: number): 0|1|2|3` with thresholds 0.3 / 0.7 / 1.0
  - The generated JSON has the shape `{ encoding: 'o200k_base', bands: { text: string; tokens: { text: string; ids: number[]; italic: boolean }[] }[] }`
  - `TokenHeadline({ band, temperature })` renders `<h1 aria-label={text}>`:
    - Token spans are `aria-hidden`, with `data-ids` and the class `tok` (plus `italic` where flagged).
    - Each span carries the style var `--i` (its index) and deterministic `--r1`/`--r2` values in [-1,1], taken from a hash of (band, index).
    - The container has `--t: temperature`.
    - The caret span comes last.
  - `TemperatureControl({ value, onChange })` is a range input named `Temperature: how playful the headline is`, with an `<output>` showing two decimals.
  - `Hero()` holds the temperature state and renders the eyebrow, control, headline, lede and two doors. Task 10 adds the portrait and Task 11 the proof strip.
- Styles:
  - Port `.tok`, `.caret`, `.temp` and the slider from mockup v4.
  - Tint: `background: rgb(var(--tkN) / calc((0.07 + 0.30 * var(--t)) * var(--tk-mul)))`, where N = index % 3 + 1.
  - Jitter: `rotate: calc(var(--r1) * var(--t) * 2.8deg)`.
  - Stream-in only under `.js`: `animation: tokIn .5s calc(var(--i) * 70ms) cubic-bezier(.2,.8,.2,1) backwards`, so the SSR HTML stays readable without JS.
  - With reduced motion: no animation, no jitter.

- [ ] **Step 1: Write the failing tests:**

```ts
// src/content/hero.test.ts
import { it, expect } from 'vitest';
import { encode, decode } from 'gpt-tokenizer/encoding/o200k_base';
import { HERO, bandOf } from './hero';
import tokens from './generated/headline-tokens.json';
it('maps temperature to bands at 0.3 / 0.7 / 1.0', () =>
  expect([0, 0.29, 0.3, 0.69, 0.7, 0.99, 1.0, 1.3].map(bandOf)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]));
it('has generated tokens that are in sync with the copy', () =>
  HERO.bands.forEach((b, i) => {
    const t = tokens.bands[i];
    expect(t.text).toBe(b.text);
    expect(t.tokens.map((x) => x.text).join('')).toBe(b.text);
    expect(t.tokens.flatMap((x) => x.ids)).toEqual(encode(b.text));
    expect(decode(t.tokens.flatMap((x) => x.ids))).toBe(b.text);
  }));
it('italicises exactly the chosen words', () =>
  HERO.bands.forEach((b, i) =>
    expect(tokens.bands[i].tokens.filter((x) => x.italic).map((x) => x.text.trim()).join('')).toBe(b.italic.join(''))));
```

```tsx
// src/components/home/Hero.test.tsx
import { it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Hero } from './Hero';
const setup = () => render(<MemoryRouter><Hero /></MemoryRouter>);
it('shows the eyebrow and the default headline as one readable sentence', () => {
  setup();
  expect(screen.getByText('Open to remote roles · freelance · contract — Surat, India (IST)')).toBeInTheDocument();
  const h1 = screen.getByRole('heading', { level: 1 });
  expect(h1).toHaveAccessibleName('I build AI that does the boring work.');
  expect(h1.querySelectorAll('.tok[aria-hidden="true"]').length).toBeGreaterThan(5);
});
it('rewrites the headline when the temperature crosses 0.7', () => {
  setup();
  const slider = screen.getByRole('slider', { name: 'Temperature: how playful the headline is' });
  expect(slider).toHaveAttribute('max', '1.3');
  fireEvent.change(slider, { target: { value: '0.8' } });
  expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName("Agents that read the PDFs, so your team doesn't.");
  expect(screen.getByText('0.80')).toBeInTheDocument();
});
it('opens the two doors', () => {
  setup();
  expect(screen.getByRole('link', { name: /See experience & résumé/ })).toHaveAttribute('href', '/about#experience');
  expect(screen.getByRole('link', { name: /Let's scope it together/ })).toHaveAttribute('href', '/contact?intent=project');
});
```

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/content/hero.test.ts src/components/home` fails with "Failed to resolve import ./hero".
- [ ] **Step 3: Write `hero.ts` and `scripts/tokenize-headlines.mjs`, then run `npm run tokens`.**
  - The script imports `../src/content/hero.ts`, which works because Node ≥ 23.6 strips TypeScript types.
  - It encodes each band with o200k_base and decodes token by token. If a piece decodes to U+FFFD, it merges ids with the next piece until the piece decodes cleanly.
  - It marks a token `italic` when its characters overlap an italic word.
  - It writes the JSON with 2-space indent.
- [ ] **Step 4: Implement `TokenHeadline`, `TemperatureControl` and `Hero`, use `<Hero/>` in `Home.tsx`, and update the routes test.** In `src/routes.test.tsx`, add `['/', 'I build AI that does the boring work.']` to the page table.
- [ ] **Step 5: Run the tests to confirm they pass.** `npx vitest run` shows all passed.
- [ ] **Step 6: Commit.** `git add -A src scripts package.json package-lock.json && git commit -m "Add tokenized hero headline with temperature control"`

### Task 10: Portrait images and the detection overlay

**Files:**
- Create: `scripts/make-portrait-images.py`, `public/images/portrait/portrait-{432,648,864}.{avif,webp}`, `public/images/portrait/portrait-864.jpg`, `src/components/home/DetectionPortrait.tsx`, `src/components/home/DetectionPortrait.test.tsx`
- Modify: `src/content/hero.ts` (add `detections` and `caption`), `src/components/home/Hero.tsx`, `src/index.css`

**Interfaces:**
- Produces:
  - `HERO.detections: { label: string; playful: string; conf: number; box: { x: number; y: number; w: number; h: number } }[]` (percentages):
    - `krishna` / `krishna (caffeinated)` / 0.99 / (38, 2.5, 24, 24)
    - `gold_chain` / `gold_chain (drip)` / 0.91 / (42, 28, 16, 8)
    - `laptop` / `laptop (47 tabs open)` / 0.97 / (54.5, 67.5, 34, 25.5)
  - `HERO.caption = 'fig. 1 — detection overlay in the style of my YOLOv8 project'`
  - `DetectionPortrait({ temperature })`:
    - A `<figure>` holding a `<picture>` with AVIF and WebP `srcset`s at 432w/648w/864w, plus a JPEG `<img>` with `width=864`, `height=1152`, `alt='Krishna Dabhi in a coffee-brown suit, holding a laptop'` and `fetchpriority="high"`.
    - The boxes and tags show playful labels when `temperature >= 1`.
    - The `<figcaption>` shows the caption and a `↻ run again` button.
  - Motion:
    - Under `.js`, boxes start hidden. After mount, a scan line runs for 1.35 s. Each box appears at `180 + 1350 * y / 100` ms, and its confidence counts up from 0.00 over 500 ms.
    - "Run again" replays the scan.
    - With reduced motion, the boxes show at once with their final confidences.

- [ ] **Step 1: Write the failing test** in `src/components/home/DetectionPortrait.test.tsx`:

```tsx
import { it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import fs from 'node:fs';
import { DetectionPortrait } from './DetectionPortrait';
it('serves sized modern images with honest alt text', () => {
  render(<DetectionPortrait temperature={0.45} />);
  const img = screen.getByRole('img', { name: 'Krishna Dabhi in a coffee-brown suit, holding a laptop' });
  expect(img).toHaveAttribute('width', '864');
  expect(img).toHaveAttribute('height', '1152');
  const sources = document.querySelectorAll('picture source');
  expect([...sources].map((s) => s.getAttribute('type'))).toEqual(['image/avif', 'image/webp']);
  expect(sources[0].getAttribute('srcset')).toContain('portrait-648.avif 648w');
  ['432', '648', '864'].forEach((w) => expect(fs.statSync(`public/images/portrait/portrait-${w}.avif`).size).toBeLessThan(200_000));
});
it('labels boxes calmly, then playfully above temperature 1', () => {
  const { rerender } = render(<DetectionPortrait temperature={0.45} />);
  expect(screen.getByText('gold_chain')).toBeInTheDocument();
  rerender(<DetectionPortrait temperature={1.1} />);
  expect(screen.getByText('laptop (47 tabs open)')).toBeInTheDocument();
});
it('never claims a live model run', () => {
  render(<DetectionPortrait temperature={0.45} />);
  expect(screen.getByText('fig. 1 — detection overlay in the style of my YOLOv8 project')).toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/\bfps\b/i);
});
it('shows final confidences at once with reduced motion', () => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce') }));
  render(<DetectionPortrait temperature={0.45} />);
  expect(screen.getByText('0.99')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run it to confirm it fails.** `npx vitest run src/components/home/DetectionPortrait.test.tsx` fails with "Failed to resolve import ./DetectionPortrait".
- [ ] **Step 3: Write and run the image script.** Run `python scripts/make-portrait-images.py design-assets/krishna-portrait.png public/images/portrait`. With Pillow and Lanczos resizing, it writes:
  - AVIF (quality 55) and WebP (quality 78) at widths 432, 648 and 864
  - a JPEG at 864 (quality 82, progressive)

  The script prints each file with its size.
- [ ] **Step 4: Implement `DetectionPortrait`** (styles ported from mockup v4: the `.frame` arch by day, the rounded rectangle with a glow by night, `.box`, `.tag` and `.scan`), and place it in `Hero`'s right column.
- [ ] **Step 5: Run the tests to confirm they pass.** `npx vitest run` shows all passed.
- [ ] **Step 6: Commit.** `git add -A scripts public/images/portrait src && git commit -m "Add optimised portrait with honest detection overlay"`

### Task 11: Proof strip and the finished Home

**Files:**
- Create: `src/components/home/ProofStrip.tsx`, `src/components/home/ProofStrip.test.tsx`
- Modify: `src/pages/Home.tsx`, `src/index.css`

**Interfaces:**
- Consumes: `profile.proof` (Task 1).
- Produces: `ProofStrip()`, a `<section aria-label="Results">` with four stats.
  - Each stat is the number (`prefix` in small mono, `value`, `suffix`), the label, and a `Source: résumé` note in mono. A stat with `href` links to it.
  - Under `.js`, the number starts hidden. The first time the strip is in view, it counts up from 0 to `value` over 1.3 s with cubic ease-out.
  - With reduced motion, or without JS, it shows the final value.

- [ ] **Step 1: Write the failing test** in `src/components/home/ProofStrip.test.tsx`:

```tsx
import { it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProofStrip } from './ProofStrip';
it('shows the four résumé numbers with sources', () => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce') }));
  render(<MemoryRouter><ProofStrip /></MemoryRouter>);
  const strip = screen.getByRole('region', { name: 'Results' });
  ['10+', '20–40 h', 'up to 60%', '95%+'].forEach((v) => expect(strip.textContent!.replace(/\s+/g, ' ')).toContain(v));
  expect(within(strip).getAllByText('Source: résumé')).toHaveLength(4);
  expect(within(strip).getByRole('link', { name: /mAP on 43 traffic-sign classes/ })).toHaveAttribute('href', '/work/traffic-sign-detection');
});
```

- [ ] **Step 2: Run it to confirm it fails.** `npx vitest run src/components/home/ProofStrip.test.tsx` fails with "Failed to resolve import ./ProofStrip".
- [ ] **Step 3: Implement `ProofStrip` and render it under `Hero` in `Home.tsx`.** Home has exactly one h1.
- [ ] **Step 4: Run the tests to confirm they pass.** `npx vitest run` shows all passed.
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Add proof strip with sourced, count-up numbers"`

### Task 12: Whole-site verification

**Files:** none new. This task fixes anything the checks find.

- [ ] **Step 1: Run the automated checks.** `npm test` shows all passed, `npx tsc -p tsconfig.app.json --noEmit` exits 0, and `npm run lint` reports no errors in the files touched.
- [ ] **Step 2: Build.** `npm run build` ends with `ok` lines for every route, `404.html`, `spa.html` and the four feed files.
- [ ] **Step 3: Check it in the browser.** Run `npm run preview:static` and open `http://localhost:4173` in a new Chrome tab.
  - Screenshot Home by day, then click the moon (the circle reveal) and screenshot Home by night.
  - Visit `/work`, `/work/traffic-sign-detection`, `/about#experience`, `/writing`, one post, `/contact`, `/lab` and `/nope`.
  - In every case, `read_console_messages` shows no errors or hydration warnings.
- [ ] **Step 4: Check a small phone.** Resize the window to 360 px wide. On Home (at temperature 0.45 and 1.3), Work, About and one post, `document.documentElement.scrollWidth <= innerWidth` holds. The mobile menu opens and closes.
- [ ] **Step 5: Check without JavaScript.** `curl -s localhost:4173/ | grep -c "boring"` is ≥ 1, and `curl -s localhost:4173/about | grep -c "Sparkbeta Tech"` is ≥ 1.
- [ ] **Step 6: Wrap up.** Close the tab, stop the server, commit any fixes, and show Krishna the screenshots and how to run `npm run preview:static`. Nothing is pushed.

---

## Open content questions (ask Krishna during execution; they don't block any task)

1. **PropertyLoop:** it was unpaid (Krishna, 2026-12-25), so it stays a take-home task. Can the Loom demo be linked (`links.demo`)?
2. **Review assistant:** resolved. Krishna's own model, trained without an LLM.
3. **Remaining project details** (Strategic Layer, trip planner, Thai chatbots, automations, face swap): what it does, a result, the tools and links. Each turns a brief entry into a full case study.

## Next plans (written after this one lands)

- **Plan 2, Pages:**
  - Home sections below the hero: selected work, what I do, latest writing, closing doors.
  - Work: the project map and the list, with filters.
  - Case-study scroll story with the self-drawing diagram.
  - About with the larger portrait and box notes.
  - Contact intent form: mailto fallback, optional form key, honeypot.
  - Writing restyle: posts move to markdown files; reading progress, table of contents, token counts.
  - The full 404 treatment.
  - Token-streamed page titles and page transitions.
- **Plan 3, Ask Krishna and Lab:**
  - Build-time index, BM25 with optional lazy semantic re-rank, extractive cited answers, the ⌘K palette.
  - The Lab's tokenizer playground, RAG inspector and AEO/GEO page check.
- **Plan 4, Polish and launch:**
  - Motion pass, share images, woff2 fonts, the axe audit and the Lighthouse budgets (spec §15).
  - Reconcile `bun.lockb`, verify on a Vercel preview, then content review with Krishna. Deploy only on Krishna's go-ahead.
