# Portfolio Plan 2: Pages — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the plan-1 shell into the full site: posts as Markdown, the Writing and post pages, streamed page titles, the Work map and filters, case-study scroll stories with self-drawing diagrams, the rest of Home, About with box notes, the Contact intent form and the full 404.

**Architecture:** Same Vite + React 18 app with build-time prerendering (plan 1). Everything that depends on the URL query, the requested path or the browser renders after mount, so prerendered HTML and the first client render always match. Animated things are hidden only under `<html class="js">` and never move with reduced motion.

**Tech Stack:** Vite 5, React 18.3, TypeScript (non-strict), Tailwind 3 plus hand-written CSS in `src/index.css`, React Router 6.30 (`useRoutes`), react-markdown + remark-math + rehype-katex, gpt-tokenizer (dev only), zod, Vitest + Testing Library. No new runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-12-25-portfolio-redesign-design.md` (§9–§13, §15, §17). Plan 1: `docs/superpowers/plans/2026-12-25-portfolio-plan-1-foundation-and-hero.md`.

**Execution:** native (Krishna's choice), on `main`, local commits only. Commit with `GIT_AUTHOR_NAME="Krishna Dabhi" GIT_AUTHOR_EMAIL="143074274+KrishnaDabhi5@users.noreply.github.com"` (same for `GIT_COMMITTER_*`) and `git -c core.safecrlf=false`; end messages with the Co-Authored-By trailer. Never push.

## Global Constraints

- Exactly one `<h1>` per page; `npm run build` must keep printing `ok` for every route, `404.html`, `spa.html` and the four feed files.
- SSR safety: no `window`, `document`, `Date.now()`, `new Date()` without an argument, or `Math.random()` during render. Query-string, path and browser-dependent output appears after mount.
- No-JS readers get the real content: hide animated items only under `.js`; with `prefers-reduced-motion: reduce` nothing moves and everything shows at once.
- Honesty (spec §17): every number has a recorded source; demos, images and captions say what they are; client names only where `client.shown`; nothing claims a model ran unless it did. Never invent project details: diagrams restate the project's own `body` text.
- Never break a word across lines: token or word pieces of one word sit in one `white-space: nowrap` group (plan 1's headline bug).
- Scrolling: Layout leaves the first load and Back/Forward to the browser (plan 1's fix pass); a page fade must not change that.
- Ask Krishna arrives in plan 3: no "⌘K", "Ask about this project" or "ask me anything" UI in this plan.
- The email appears only through `site.email`; the phone number never appears.
- No horizontal scrolling at 360 px on any page.
- Keyframes use the `kd-` prefix; colours come from the existing CSS variables (`--line`, `--gold-ui`, `--emph`, `--box`, `--tag-ink`, `--tk1..3`).
- Commands: `npx vitest run`, `npx tsc -p tsconfig.app.json --noEmit`, `npm run build`, `npm run preview:static` (port 4173).

## Review Focus

1. **A visitor on any unknown URL** (`/nope`, `/work/old-thing`) gets `404.html`, which was prerendered for a placeholder path: hydration must not warn, and the tokens and suggestions must describe the real path. Test in Task 11.
2. **A deep link with a query string** (`/work?area=automation`, `/contact?intent=project`) hits prerendered HTML built without it: no hydration warning, and the filter or intent applies right after load. Tests in Tasks 5 and 10.
3. **An old post URL after posts move to Markdown files:** every old id still lands on the same new slug. Test in Task 1.
4. **A keyboard-only visitor on the project map:** Tab reaches every dot, focus shows its preview, Enter opens it; the list below is a full alternative. Test in Task 6.
5. **The contact form without a form key, or with the spam trap filled:** the mailto path works, "Copy email" is always there, and a filled trap sends nothing. Test in Task 10.

---

## File Structure

| Path | Responsibility |
|---|---|
| `src/content/frontmatter.ts` | Parse `key: <JSON>` frontmatter. No imports (Node loads it in scripts). |
| `src/content/posts/*.md` | The 8 local posts, with `##` headings. |
| `src/content/posts.ts` | Post API (unchanged names) over Markdown files plus the inline Medium list. |
| `src/content/generated/post-stats.json` | Token and word counts per local post, written by `npm run tokens`. |
| `src/components/writing/*` | Writing index rows, featured post, reading progress, table of contents. |
| `src/components/site/StreamTitle.tsx` | Word-streamed `<h1>` for every page but Home. |
| `src/content/workFilters.ts` | Parse and apply `?area=` / `?kind=`. |
| `src/content/projectMap.ts`, `scripts/project-map.ts`, `src/content/generated/project-map.json` | Map coordinates. |
| `src/components/work/*` | Map, filter chips, project list. |
| `src/components/case/*` | Diagram, reveal, metric count-up. |
| `src/content/home.ts`, `src/components/home/{SelectedWork,WhatIDo,LatestWriting,ClosingDoors}.tsx` | Home sections. |
| `src/content/contact.ts`, `src/components/contact/*` | Intents, mailto, submit, the form. |
| `src/lib/closest.ts` | Fuzzy page matcher for the 404. |

---

### Task 1: Posts as Markdown files

**Files:**
- Create: `src/content/frontmatter.ts`, `src/content/frontmatter.test.ts`, `src/content/posts/<slug>.md` (8 files), `scripts/posts-to-markdown.mjs` (one-off, deleted in Step 6), `src/content/generated/post-stats.json`
- Modify: `src/content/posts.ts`, `src/content/posts.test.ts`, `scripts/tokenize-headlines.mjs` (also writes post stats)

**Interfaces:**
- Produces:
  - `parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string }`. The file starts with `---\n`, each line until the next `---` is `key: <JSON value>`; the body is the rest with leading blank lines removed. Throws on a line that isn't `key: <JSON>`.
  - Markdown file frontmatter keys: `title`, `legacyId` (the old `id`, the full title), `date` (`YYYY-MM-DD`), `tags` (array), `excerpt` (optional), `featured` (optional boolean).
  - `SitePost` gains `readingMinutes: number` (local: `Math.max(1, Math.ceil(words / 220))`; Medium: `0`) and `tokens: number | null` (local: from `post-stats.json`; Medium: `null`).
  - `post-stats.json`: `{ encoding: "o200k_base", posts: { [slug]: { tokens: number, words: number } } }`, with `tokens = encode(body).length` and `words = body.split(/\s+/).filter(Boolean).length`.
  - `getPosts`, `getLocalPosts`, `getPost`, `legacyPostTarget`, `postDescription` and `allTags` keep their signatures.
  - `SitePost.id` stays the old id (a Markdown post's `legacyId`): `legacyRedirects()` (`src/prerender/redirects.ts`, plan 1's fix pass) builds the 301s in `vercel.json` from it, and `src/prerender/redirects.test.ts` must keep passing with `vercel.json` unchanged.
- Loading: `import.meta.glob("./posts/*.md", { query: "?raw", import: "default", eager: true })`. Medium entries stay inline in `posts.ts`.

- [ ] **Step 1: Write the failing tests.** In `src/content/frontmatter.test.ts`:

```ts
import { it, expect } from 'vitest';
import { parseFrontmatter } from './frontmatter';
it('reads JSON values and the body', () => {
  const { data, body } = parseFrontmatter('---\ntitle: "A: B"\ntags: ["x", "y"]\nfeatured: true\n---\n\n# Hi\n');
  expect(data).toEqual({ title: 'A: B', tags: ['x', 'y'], featured: true });
  expect(body).toBe('# Hi\n');
});
it('rejects a line that is not key: JSON', () => expect(() => parseFrontmatter('---\ntitle: oops\n---\n')).toThrow(/title/));
```

Append to `src/content/posts.test.ts`:

```ts
import { encode } from 'gpt-tokenizer/encoding/o200k_base';
import stats from './generated/post-stats.json';
const OLD_LOCAL_IDS = [
  'ETL Pipeline Best Practices: Lessons From Building Real Pipelines',
  'My Freelance Journey: What Three Years of Working With International Clients Taught Me',
  'Python for Data Engineers: The Only Guide You Actually Need',
  'Power BI in 2026: Why It Is Still the Best Tool for Business Dashboards',
  'Data Engineering in 2026: What Nobody Told Me When I Started',
  'Building ML Models from Scratch',
  'AI in Real Life: How Artificial Intelligence Is Solving Everyday Problems',
  'YOLOv8 Model Review: A Simple and Practical Overview',
];
it('keeps every old post id working after the move to Markdown', () =>
  OLD_LOCAL_IDS.forEach((id) => expect(legacyPostTarget(id)).toEqual({ kind: 'local', slug: slugify(id) })));
it('gives every local post real headings and no repeated title', () =>
  getLocalPosts().forEach((p) => {
    expect(p.content).toMatch(/^## \S/m);
    expect(p.content.trimStart().startsWith(p.title)).toBe(false);
  }));
it('has token and word counts in sync with the Markdown', () =>
  getLocalPosts().forEach((p) => {
    expect(stats.posts[p.slug].tokens).toBe(encode(p.content).length);
    expect(p.tokens).toBe(stats.posts[p.slug].tokens);
    expect(p.readingMinutes).toBe(Math.max(1, Math.ceil(stats.posts[p.slug].words / 220)));
  }));
```

(`slugify` comes from `@/lib/slug`; add the imports the file lacks.)

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/content` fails with "Failed to resolve import ./frontmatter".
- [ ] **Step 3: Write `parseFrontmatter`, then convert the posts.** `scripts/posts-to-markdown.mjs` loads the current `posts.ts` local entries through `npx vite-node` (or by copying them into the script) and writes one file per post named `<slugify(title)>.md`:
  - frontmatter from the fields above, values JSON-encoded;
  - body: drop a first line equal to the title; turn whitespace-only lines into empty lines; then, in each blank-line-separated block, make the first line a `## ` heading when it is ≤ 80 characters, ends without `.`, `?`, `!` or `:`, and the block has more lines.
  - Read every generated file and fix misfires by hand (a heading that is really a sentence, a list that lost its marker). Do not change wording.
- [ ] **Step 4: Switch `posts.ts` to the files and extend `npm run tokens`** so `scripts/tokenize-headlines.mjs` also reads `src/content/posts/*.md` (with `../src/content/frontmatter.ts`) and writes `post-stats.json` (2-space indent). Run `npm run tokens`.
- [ ] **Step 5: Run the tests.** `npx vitest run` passes, and `npm run build` still lists all 8 `/writing/...` routes as `ok`.
- [ ] **Step 6: Commit.** Delete `scripts/posts-to-markdown.mjs`, then `git add -A src scripts && git commit -m "Move local posts to Markdown files with real headings"`.

---

### Task 2: Writing index

**Files:**
- Create: `src/components/writing/PostRow.tsx`, `src/components/writing/FeaturedPost.tsx`, `src/pages/Writing.test.tsx`
- Modify: `src/pages/Writing.tsx`, `src/index.css`
- Delete: `src/components/posts/PostCard.tsx`, and `NewsletterCard.tsx` if nothing imports it

**Interfaces:**
- Consumes: `SitePost.readingMinutes`, `SitePost.tokens` (Task 1), `formatMonth` (`src/lib/dates.ts`, plan 1).
- Produces:
  - `featuredPost(posts: SitePost[]): SitePost`: the first local post with `featured: true`, else the newest local post.
  - `PostRow({ post })`: an `<article>` with an `<h3>` link (local: `/writing/<slug>`; Medium: `externalUrl`, new tab, with the text `on Medium ↗`), a mono meta line `<date> · <N> min read · <N> tokens` (local) or `<date> · on Medium ↗`, and tag chips.
  - The page: `StreamTitle` arrives in Task 4, so keep the plain `<h1>` here; the featured post card, then search (label "Search posts") and the tag chips (`allTags`, a `role="group"` with `aria-pressed` buttons), then the rows of every post except the featured one, newest first.

- [ ] **Step 1: Write the failing test** `src/pages/Writing.test.tsx`:

```tsx
// render <Writing/> inside MemoryRouter (future flags) and HelmetProvider
it('features the newest local post when none is flagged', () => {
  // expect the featured region (aria-label "Featured post") to name 'ETL Pipeline Best Practices: Lessons From Building Real Pipelines'
});
it('marks Medium posts and links them out', () => {
  // the row link for 'Let's Talk About NLP' (title of medium-a544419b36f9) has target _blank and the row text contains 'on Medium ↗'
});
it('shows reading time and tokens for local posts', () => {
  // a local row's meta matches /\d+ min read · [\d,]+ tokens/
});
it('filters by search and by tag', async () => {
  // type 'power bi' → only the Power BI post row remains; press the 'ML' chip → aria-pressed true and only ML-tagged rows show
});
```

Write the assertions out in full with the exact strings above (read the Medium title from `posts.ts`).

- [ ] **Step 2: Run it to confirm it fails.** `npx vitest run src/pages/Writing.test.tsx` fails (no "Featured post" region).
- [ ] **Step 3: Implement** `featuredPost`, `PostRow`, `FeaturedPost` and the page. Token counts print with `toLocaleString("en-US")`. Styles: rows separated by `--line`, title hover underline sweep (`background-size` transition), chips like `.chips`.
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Restyle the Writing index with a featured post, reading time and tokens"`

---

### Task 3: Post page: progress, contents, tokens, newer and older

**Files:**
- Create: `src/components/writing/ReadingProgress.tsx`, `src/components/writing/TableOfContents.tsx`, `src/pages/Post.test.tsx`
- Modify: `src/pages/Post.tsx`, `src/content/posts.ts`, `src/index.css`

**Interfaces:**
- Produces:
  - `postHeadings(markdown: string): { id: string; text: string }[]` in `posts.ts`: every `## ` line, `id = slugify(text)`, duplicates suffixed `-2`, `-3`.
  - `adjacentPosts(slug: string): { newer: SitePost | null; older: SitePost | null }` among local posts sorted by date, newest first, ties broken by title.
  - The post `<h2>`s get those ids (react-markdown `components.h2`, ids taken in order from `postHeadings`).
  - `TableOfContents` renders only when there are 3 or more headings: `<nav aria-label="On this page">` with links `#<id>`.
  - `ReadingProgress`: a fixed 2 px bar (`aria-hidden`) scaled by scroll position of the article, updated on scroll with `requestAnimationFrame`; renders nothing on the server.
  - Meta line under the title: `<formatted date> · <N> min read · <N> tokens`.
  - Footer nav `aria-label="More writing"` with `← Newer: <title>` and `Older: <title> →`.

- [ ] **Step 1: Write the failing test** `src/pages/Post.test.tsx`:

```tsx
it('lists the headings and links to them', () => {
  // render /writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines
  // the "On this page" nav has one link per postHeadings(content) item; each href '#id' matches a rendered h2's id
});
it('shows reading time and the token count', () => {
  // the meta line matches /min read · [\d,]+ tokens/
});
it('links to the newer and older posts', () => {
  // for the newest post there is no Newer link and the Older link names the next post by date
});
it('numbers duplicate headings', () => expect(postHeadings('## A\n\n## A')).toEqual([{ id: 'a', text: 'A' }, { id: 'a-2', text: 'A' }]));
```

- [ ] **Step 2: Run it to confirm it fails.** `npx vitest run src/pages/Post.test.tsx` fails (`postHeadings` is not exported).
- [ ] **Step 3: Implement.** On wide screens (≥ 1100 px) the contents list sits in a sticky column beside the text; below that it sits above the text.
- [ ] **Step 4: Run the tests.** `npx vitest run` passes, including the plan-1 hydration test.
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Add reading progress, contents and newer/older links to posts"`

---

### Task 4: Streamed page titles and page fade

**Files:**
- Create: `src/components/site/StreamTitle.tsx`, `src/components/site/StreamTitle.test.tsx`
- Modify: `src/pages/{Work,Lab,Writing,About,Contact,CaseStudy,Post,NotFound}.tsx`, `src/components/site/Layout.tsx`, `src/index.css`

**Interfaces:**
- Produces: `StreamTitle({ text, className }: { text: string; className?: string })` renders `<h1 aria-label={text} className="page-title ...">` with one `aria-hidden` span per word (class `stw`, style `--i: index`), spaces as text between them, and a `caret` span last. The container sets `--step` to `min(70, floor(900 / words))` ms, so the whole title lands within 900 ms.
- CSS: under `.js`, `.stw` animates `kd-tok-in` with delay `calc(var(--i) * var(--step) * 1ms)`; the caret blinks twice then fades (`kd-caret-out`); reduced motion: no animation.
- Layout wraps `<Outlet/>` in `<div key={pathname} className="page-enter">`; under `.js` it fades in over 220 ms (`kd-page-in`); reduced motion: none. (The router is not a data router, so View Transitions for navigation are out; the spec allows a fade.)
- Every page but Home uses `StreamTitle` for its `<h1>`; Home keeps `TokenHeadline`.

- [ ] **Step 1: Write the failing test:**

```tsx
import { render, screen } from '@testing-library/react';
import { StreamTitle } from './StreamTitle';
it('is one readable heading made of word pieces', () => {
  render(<StreamTitle text="Traffic-sign detection with YOLOv8" />);
  const h1 = screen.getByRole('heading', { level: 1, name: 'Traffic-sign detection with YOLOv8' });
  expect(h1.querySelectorAll('.stw[aria-hidden="true"]')).toHaveLength(4);
  expect(h1).toHaveTextContent('Traffic-sign detection with YOLOv8');
  expect(h1.style.getPropertyValue('--step')).toBe('70');
});
it('fits long titles into 900 ms', () => {
  render(<StreamTitle text={Array(30).fill('word').join(' ')} />);
  expect(screen.getByRole('heading').style.getPropertyValue('--step')).toBe('30');
});
```

- [ ] **Step 2: Run it to confirm it fails.** `npx vitest run src/components/site/StreamTitle.test.tsx` fails with "Failed to resolve import ./StreamTitle".
- [ ] **Step 3: Implement it, use it on the eight pages, add the Layout fade.**
- [ ] **Step 4: Run the tests.** `npx vitest run` passes; `src/routes.test.tsx` still finds every page's h1 by text.
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Stream page titles in word by word and fade between pages"`

---

### Task 5: Work filters and list

**Files:**
- Create: `src/content/workFilters.ts`, `src/content/workFilters.test.ts`, `src/components/work/{FilterChips,ProjectList}.tsx`, `src/pages/Work.test.tsx`
- Modify: `src/pages/Work.tsx`, `src/content/projects.ts`, `src/index.css`

**Interfaces:**
- Produces:
  - `type WorkFilters = { areas: Area[]; kind: Kind | null }`
  - `parseWorkFilters(search: string): WorkFilters`: `?area=` is a comma list, `?kind=` one value; unknown values are dropped.
  - `filtersToSearch(f: WorkFilters): string` (`""` when empty; `?area=a,b&kind=k` otherwise).
  - `filterProjects(list: Project[], f: WorkFilters): Project[]`: a project matches when it shares any selected area (or none are selected) and matches the kind (or none is selected).
  - `projectYear(p: Project): string | null`: the last four-digit year in `p.period`.
  - `projectOutcome(p: Project): string`: `"<value> <label>"` of the first metric, else `p.summary`.
  - `Work` keeps `filters` in state, starting empty; an effect reads `location.search` after mount; chip presses update state and `navigate({ search }, { replace: true })`.
  - `ProjectList`: groups by kind (labels as plan 1), each item an `<li id={slug}>` with the title (linked when `status === "full"`), the outcome line, tags and the year. A live region (`aria-live="polite"`) says `Showing N of 12 projects`.

- [ ] **Step 1: Write the failing tests.** `workFilters.test.ts`:

```ts
it('parses areas and kind, dropping unknown values', () =>
  expect(parseWorkFilters('?area=automation,llm-apps,nope&kind=client')).toEqual({ areas: ['automation', 'llm-apps'], kind: 'client' }));
it('round-trips to a query string', () => expect(filtersToSearch({ areas: ['automation'], kind: null })).toBe('?area=automation'));
it('matches any selected area and the kind', () =>
  expect(filterProjects(projects, { areas: ['automation'], kind: 'sparkbeta' }).map((p) => p.slug)).toEqual(['growth-automations']));
it('reads the year from the period', () => expect(projectYear(getProject('propertyloop-fund-data-chatbot')!)).toBe('2026'));
```

`Work.test.tsx`:

```tsx
it('applies ?area= after load without a hydration warning', async () => {
  // render('/work') from entry-server into a div, spy console.error, hydrateRoot at '/work?area=automation'
  // expect no console.error; then the list shows only automation projects and the live region says 'Showing 2 of 12 projects'
});
it('toggles a chip and writes it to the URL', async () => {
  // press 'Search visibility' → aria-pressed true, the location search becomes '?area=search-visibility'
});
```

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/content/workFilters.test.ts src/pages/Work.test.tsx` fails with "Failed to resolve import ./workFilters".
- [ ] **Step 3: Implement** the helpers, chips (`role="group"`, `aria-label` "Filter by area" / "Filter by kind", `aria-pressed` buttons, a "Clear" button when any filter is set) and the list.
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Add Work filters from the URL and a grouped project list"`

---

### Task 6: Project map

**Files:**
- Create: `src/content/projectMap.ts`, `src/content/projectMap.test.ts`, `scripts/project-map.ts`, `src/content/generated/project-map.json`, `src/components/work/ProjectMap.tsx`, `src/components/work/ProjectMap.test.tsx`
- Modify: `src/pages/Work.tsx`, `package.json` (script `"map": "vite-node scripts/project-map.ts"`), `src/index.css`

**Interfaces:**
- Produces:
  - `computeProjectMap(list: Project[]): { method: "similarity" | "topic"; points: Record<string, { x: number; y: number }> }`, pure and deterministic:
    - Text per project: title, summary, tags and area labels, lower-cased, split on non-letters, words of 3+ letters.
    - TF-IDF vectors (`idf = ln(N / df)`), cosine distances, classical MDS to 2-D (double-centred squared distances; top two eigenvectors by power iteration, 200 iterations, fixed start vector `[1, 2, …, N]`).
    - Coordinates scaled into `[0.08, 0.92]` on both axes and rounded to 3 decimals.
    - Readability check: if the mean distance between same-area projects is not below the mean distance between different-area projects, return `method: "topic"` instead, with each area's projects spread on a small circle around a fixed centre (`AREA_CENTRES` below).
  - `AREA_CENTRES: Record<Area, {x, y}>`: rag-chatbots (0.22, 0.3), automation (0.5, 0.2), search-visibility (0.8, 0.3), vision-generative (0.22, 0.72), data-analytics (0.5, 0.82), llm-apps (0.8, 0.72).
  - `mapPoint(p: Project, map: typeof generated): { x: number; y: number }`: the stored point, else its first area's centre (a project added without running `npm run map` still shows).
  - `project-map.json` = `computeProjectMap(projects)`, written by `npm run map` (2-space indent).
  - Caption: `similarity` → "Each dot is a project. Similar projects sit closer together: positions come from the text of each summary (TF-IDF, projected to 2-D)." `topic` → "Each dot is a project, grouped by topic."
  - `ProjectMap({ projects, filters })`: a `<figure>`; dots are `<a>` elements in a `<ul>` ordered top-to-bottom then left-to-right, absolutely placed at `x%`/`y%`, coloured by first area (`--area-<area>` variables, six new colours that pass 3:1 against both themes' background), with `aria-label="<title> — <area label>"` and `aria-describedby` pointing at a preview card (title, outcome, "Open case study" or "See in the list"). Full projects link to `/work/<slug>`, brief ones to `#<slug>`. Dots that fail the filters get `data-dim` (half opacity) but stay focusable. A legend lists the six areas. Hidden below 600 px (the list stays).

- [ ] **Step 1: Write the failing tests.** `projectMap.test.ts`:

```ts
it('is in sync with the projects', () => expect(generated).toEqual(computeProjectMap(projects)));
it('keeps every point inside the map', () =>
  Object.values(generated.points).forEach(({ x, y }) => [x, y].forEach((v) => expect(v).toBeGreaterThanOrEqual(0.08) && expect(v).toBeLessThanOrEqual(0.92))));
it('places a project without coordinates at its area centre', () =>
  expect(mapPoint({ ...projects[0], slug: 'brand-new', areas: ['automation'] }, generated)).toEqual(AREA_CENTRES.automation));
it('is deterministic', () => expect(computeProjectMap(projects)).toEqual(computeProjectMap(projects)));
```

`ProjectMap.test.tsx`:

```tsx
it('gives every project a focusable, described dot', () => {
  // 12 links; the traffic-sign link has name 'Traffic-sign detection with YOLOv8 — Vision & generative' and href '/work/traffic-sign-detection'
  // the Strategic Layer link points to '#strategic-layer-ai-search'; each link's aria-describedby element contains its summary or outcome
});
it('dims what the filters exclude but keeps it reachable', () => {
  // with filters { areas: ['automation'], kind: null } non-automation links have data-dim and no tabindex="-1"
});
it('says how the map was made', () => { /* caption matches the method in project-map.json */ });
```

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/content/projectMap.test.ts src/components/work` fails with "Failed to resolve import ./projectMap".
- [ ] **Step 3: Implement `computeProjectMap`, write the script, run `npm run map`**, then look at the dots: record in the ledger which method was chosen and the two mean distances the script printed.
- [ ] **Step 4: Implement `ProjectMap` and place it above the list on `/work`.**
- [ ] **Step 5: Run the tests.** `npx vitest run` passes.
- [ ] **Step 6: Commit.** `git add -A src scripts package.json && git commit -m "Add the project map with positions from text similarity"`

---

### Task 7: Case-study scroll story

**Files:**
- Create: `src/content/diagrams.ts`, `src/components/case/{ArchitectureDiagram,Reveal,MetricCount}.tsx`, `src/components/case/case.test.tsx`
- Modify: `src/content/schema.ts`, `src/content/projects.ts`, `src/pages/CaseStudy.tsx`, `src/index.css`

**Interfaces:**
- Produces:
  - `DiagramSchema = { nodes: { id: string; label: string; col: int ≥ 0; row: int ≥ 0 }[]; edges: { from: string; to: string }[] }`, refined so every edge names existing nodes and no two nodes share a cell. `ProjectSchema.diagram` is optional.
  - `src/content/diagrams.ts` exports `DIAGRAMS: Record<slug, Diagram>`, merged into `projects` by slug. Labels restate each project's own text only:
    - `propertyloop-fund-data-chatbot`: ui "Gradio chat" (0,1) → cls "Classifier: 20+ question types" (1,1) → data "pandas over the holdings and trades CSVs" (2,1) → ans "Answer from the data" (3,0); data → none "“Sorry, cannot find the answer”" (3,2); cls → llm "OpenAI (optional path)" (2,0) → ans.
    - `traffic-sign-detection`: gtsrb "GTSRB: ~50,000 images, 43 classes" (0,0) → yolo "YOLOv8 with transfer learning" (1,0) → det "Real-time detection, 30+ FPS" (2,0).
    - `review-draft-assistant`: input "The customer's own input" (0,0) → model "My text-generation model (10,000+ reviews)" (1,0) → draft "Draft review" (2,0) → post "Customer approves and posts it" (3,0).
    - `music-recommender`: content "Content-based: cosine similarity" (0,0), users "User profiling: collaborative" (0,1), both → recs "Recommendations" (1,0).
    - `dsa-instructor-chatbot`: q "Student's question" (0,0) → gemini "Google Gemini API" (1,0) → ans "Answer and topic recommendations" (2,0).
    - `job-hunt-automation`: jobs "Job postings" (0,0) → n8n "n8n workflow" (1,0) → airtable "Airtable for storage" (2,0); n8n → tg "Telegram notifications" (2,1).
  - `ArchitectureDiagram({ diagram, title })`: `<figure>` with an SVG (`role="img"`, `aria-labelledby` its caption); cells 220 × 96 px; nodes are rounded rects with wrapped labels; edges are `<path class="edge" pathLength="1">` drawing themselves (`stroke-dashoffset` 1 → 0, 120 ms apart) once the figure is 35 % in view, under `.js`. The caption reads "How it fits together". A visually hidden `<ol>` lists each edge as "<from label> → <to label>". On narrow screens the SVG scrolls inside its own box (`overflow-x: auto`), never the page.
  - `Reveal({ children, as })`: wraps a section; under `.js` it fades and rises 12 px once in view; reduced motion: shown at once.
  - `splitMetric(value: string): { prefix: string; number: number; suffix: string } | null` (`"~90%"` → `{ "~", 90, "%" }`; `"30+ FPS"` → `{ "", 30, "+ FPS" }`; no digits → `null`), and `MetricCount` counting the number up once in view (1.3 s, cubic ease-out; final value in the HTML; reduced motion: final at once).
  - Case-study page order: breadcrumb, `StreamTitle`, context line (`projectMeta`), tag chips, public links; sections The problem, What I built (with the diagram when present), Result (metrics with `MetricCount` and "Source: …"), Stack; then "Next project →" to the next full project by `order`, wrapping to the first.

- [ ] **Step 1: Write the failing tests** in `src/components/case/case.test.tsx`:

```tsx
it('rejects an edge to a missing node', () =>
  expect(DiagramSchema.safeParse({ nodes: [{ id: 'a', label: 'A', col: 0, row: 0 }], edges: [{ from: 'a', to: 'b' }] }).success).toBe(false));
it('draws one path per edge and lists them for screen readers', () => {
  // render ArchitectureDiagram for traffic-sign-detection: 2 '.edge' paths; list items 'GTSRB: ~50,000 images, 43 classes → YOLOv8 with transfer learning' and 'YOLOv8 with transfer learning → Real-time detection, 30+ FPS'
});
it('splits metrics into a countable number', () => {
  expect(splitMetric('~90%')).toEqual({ prefix: '~', number: 90, suffix: '%' });
  expect(splitMetric('30+ FPS')).toEqual({ prefix: '', number: 30, suffix: '+ FPS' });
  expect(splitMetric('Live')).toBeNull();
});
it('links to the next full project and wraps around', () => {
  // render /work/<last full project by order> → 'Next project' link points to the first full project
});
```

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/components/case` fails with a missing import.
- [ ] **Step 3: Implement** the schema, the six diagrams, the components and the page.
- [ ] **Step 4: Run the tests.** `npx vitest run` passes (the schema test proves all six diagrams parse).
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Turn case studies into scroll stories with self-drawing diagrams"`

---

### Task 8: The rest of Home

**Files:**
- Create: `src/content/home.ts`, `src/components/home/{SelectedWork,WhatIDo,LatestWriting,ClosingDoors}.tsx`, `src/pages/Home.test.tsx`
- Modify: `src/pages/Home.tsx`, `src/index.css`

**Interfaces:**
- Consumes: `getFeaturedProjects`, `projectOutcome` (Task 5), `getPosts`, `HERO.doors`, `Reveal` (Task 7).
- Produces:
  - `SERVICES` in `home.ts`, in this order:
    - "RAG chatbots and AI assistants" — "Chatbots that answer from your own documents and data, and say so when the answer isn't there." → `/work?area=rag-chatbots`
    - "Workflow automation" — "Blog, lead-generation and outreach workflows that run on their own." → `/work?area=automation`
    - "AI search visibility" — "SEO, AEO and GEO, so search engines and AI answer engines can find and quote you." → `/work?area=search-visibility`
    - "AI features, ML and vision" — "LLM features, machine learning and computer vision inside real products." → `/work?area=llm-apps,vision-generative`
  - Sections under the proof strip, each in `Reveal` with an `<h2>`:
    1. "Selected work": up to 4 featured projects by `order` as large cards: area label, title, outcome line (`projectOutcome`); full projects link to `/work/<slug>`, brief ones to `/work#<slug>`; then "See all work →".
    2. "What I do": the four service tiles.
    3. "Latest writing": the three newest posts as `PostRow` (Task 2), then "All writing →".
    4. "Hiring, or have a project?": the two doors again.

- [ ] **Step 1: Write the failing test** `src/pages/Home.test.tsx`:

```tsx
it('keeps one h1 and adds the four sections', () => {
  // render '/' through App: exactly one h1; h2s 'Selected work', 'What I do', 'Latest writing', 'Hiring, or have a project?'
});
it('shows the featured projects in order', () => {
  // the Selected work cards name, in order: 'SEO, AEO & GEO for Strategic Layer', the Thai chatbots title, 'Fund-data chatbot for PropertyLoop', 'Traffic-sign detection with YOLOv8' (read the exact titles from projects.ts)
});
it('links each service to the filtered Work page', () => {
  // 'AI features, ML and vision' tile href '/work?area=llm-apps,vision-generative'
});
it('lists the three newest posts', () => { /* three rows, in getPosts() order */ });
```

- [ ] **Step 2: Run it to confirm it fails.** `npx vitest run src/pages/Home.test.tsx` fails (no "Selected work" heading).
- [ ] **Step 3: Implement.** Cards lift 2 px on hover, arrows nudge 5 px (as the doors); two cards per row above 980 px, one below.
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Add selected work, services, latest writing and closing doors to Home"`

---

### Task 9: About: portrait with notes and the hiring box

**Files:**
- Modify: `src/components/home/DetectionPortrait.tsx`, `src/content/hero.ts`, `src/pages/About.tsx`, `src/index.css`
- Create: `src/pages/About.test.tsx`

**Interfaces:**
- Produces:
  - `HERO.notes: Record<string, string>` keyed by detection label:
    - `krishna`: "Krishna Dabhi · AI engineer · Surat, India (IST)"
    - `gold_chain`: "Confidence 0.91. A style choice, not a skill."
    - `laptop`: "Where the chatbots and automations get built."
  - `DetectionPortrait({ temperature, notes?, variant? })`: `variant: "hero" | "about"` (default `"hero"`; `"about"` is 520 px wide and drops `fetchpriority`). With `notes`, the boxes container is no longer `aria-hidden`, and each box holds a `<button type="button" className="det-box__hit">` with `aria-label="<label>: <note>"`; hover or focus shows the note in a small card under the tag.
  - About, top to bottom: `StreamTitle` "About", the portrait (temperature 0.45, notes) beside the bio, then the existing experience, skills, certifications and languages, the résumé button, and a "Hiring?" box: "I'm looking for remote AI engineer roles: LLM apps, RAG, agents and automation." plus `profile.availability.open` as a list and a primary link "Talk about a role" → `/contact?intent=role`.

- [ ] **Step 1: Write the failing test** `src/pages/About.test.tsx`:

```tsx
it('explains each box when focused', () => {
  // render '/about': button named 'laptop: Where the chatbots and automations get built.' exists
});
it('offers the hiring box', () => {
  // link 'Talk about a role' → '/contact?intent=role'; the three availability items are listed
});
it('keeps one h1 named About', () => { /* getAllByRole('heading', { level: 1 }) has length 1 */ });
```

- [ ] **Step 2: Run it to confirm it fails.** `npx vitest run src/pages/About.test.tsx` fails (no such button).
- [ ] **Step 3: Implement.** The plan-1 portrait tests must keep passing (hero variant unchanged).
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Add the About portrait with box notes and a hiring box"`

---

### Task 10: Contact intent form

**Files:**
- Create: `src/content/contact.ts`, `src/content/contact.test.ts`, `src/components/contact/{IntentCards,ContactForm,CopyEmail}.tsx`, `src/pages/Contact.test.tsx`
- Modify: `src/pages/Contact.tsx`, `src/vite-env.d.ts` (`VITE_FORM_ENDPOINT`, `VITE_FORM_KEY`), `src/index.css`

**Interfaces:**
- Produces:
  - `type Intent = "role" | "contract" | "project" | "other"`; `INTENTS: { id: Intent; label: string; blurb: string }[]`: "Full-time remote role", "Contract role", "Freelance project", "Something else".
  - `intentFromSearch(search: string): Intent | null`.
  - `type ContactValues = { name: string; email: string; company: string; message: string; what?: string; timeline?: string; budget?: string; roleTitle?: string; jobUrl?: string; website: string }` (`website` is the spam trap).
  - Fields: all intents: name*, email*, company, message*. Project adds what* ("What should it do?"), timeline* (`As soon as possible`, `Within a month`, `In 1–3 months`, `Just exploring`) and budget (`Under $1k`, `$1k–$5k`, `$5k–$15k`, `$15k+`, `Not sure yet`). Role and contract add roleTitle* and jobUrl (must be a URL when given).
  - `validateContact(intent, v): Partial<Record<keyof ContactValues, string>>` with messages "Please add your name.", "Please add an email I can reply to.", "That email doesn't look right.", "Please add a short message.", "Please say what it should do.", "Please pick a timeline.", "Please add the role title.", "That link doesn't look right."
  - `buildMailto(intent, v, to = site.email): string`: `mailto:<to>?subject=<encoded "<intent label> — <name>">&body=<encoded lines "Label: value", skipping empty fields, message last>`.
  - `submitContact(intent, v, config: { endpoint?: string; key?: string }, fetchImpl = fetch): Promise<"sent" | "mailto" | "spam" | "error">`: trap filled → `"spam"` (nothing sent); no endpoint or key → `"mailto"`; else POST JSON `{ access_key, subject, from_name, email, intent, ...fields }`, `"sent"` on `response.ok`, otherwise `"error"`.
  - The page: `StreamTitle` "Contact", the summary line, intent cards (`role="radiogroup"`; the `?intent=` value is applied after mount), the form for the chosen intent (errors announced via `aria-describedby` and a `role="alert"` summary), "Copy email" (always visible; `navigator.clipboard.writeText(site.email)` then "Copied"), and the socials. On `"mailto"` the page sets `window.location.href` to `buildMailto(...)` and shows "Your email app should open with the message ready. If it doesn't, copy my email above." On `"sent"`: "Thanks — I'll reply within two working days." On `"spam"`: the same thanks text, with nothing sent. On `"error"`: "That didn't send. Please email me instead." with the copy button. No phone number anywhere.

- [ ] **Step 1: Write the failing tests.** `contact.test.ts`:

```ts
it('reads the intent from the URL', () => { expect(intentFromSearch('?intent=project')).toBe('project'); expect(intentFromSearch('?intent=x')).toBeNull(); });
it('asks project questions only for projects', () => {
  expect(validateContact('project', base)).toMatchObject({ what: 'Please say what it should do.', timeline: 'Please pick a timeline.' });
  expect(validateContact('other', base)).toEqual({});
});
it('builds a mailto with the intent and every filled field', () => {
  const url = buildMailto('project', { ...base, what: 'A RAG bot', timeline: 'Within a month' }, 'me@example.com');
  expect(url.startsWith('mailto:me@example.com?subject=')).toBe(true);
  expect(decodeURIComponent(url)).toContain('Freelance project — Ada');
  expect(decodeURIComponent(url)).toContain('Timeline: Within a month');
});
it('sends nothing when the trap is filled', async () => {
  const fetchImpl = vi.fn();
  expect(await submitContact('other', { ...base, website: 'spam.biz' }, { endpoint: 'https://x', key: 'k' }, fetchImpl)).toBe('spam');
  expect(fetchImpl).not.toHaveBeenCalled();
});
it('falls back to mailto without a form key', async () => expect(await submitContact('other', base, {}, vi.fn())).toBe('mailto'));
it('posts to the form service when configured', async () => {
  const fetchImpl = vi.fn().mockResolvedValue({ ok: true });
  expect(await submitContact('other', base, { endpoint: 'https://api.example/submit', key: 'k' }, fetchImpl)).toBe('sent');
  expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toMatchObject({ access_key: 'k', email: 'ada@example.com' });
});
```

(`base` = `{ name: 'Ada', email: 'ada@example.com', company: '', message: 'Hello', website: '' }`.)

`Contact.test.tsx`:

```tsx
it('preselects the intent from ?intent= after load without a hydration warning', async () => {
  // hydrate prerendered '/contact' at '/contact?intent=project': no console.error; the 'Freelance project' radio is checked and the Timeline field shows
});
it('always offers Copy email', async () => { /* button 'Copy email' calls navigator.clipboard.writeText with site.email, then reads 'Copied' */ });
it('shows field errors on an empty submit', async () => { /* 'Please add your name.' is announced */ });
```

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/content/contact.test.ts src/pages/Contact.test.tsx` fails with "Failed to resolve import ./contact".
- [ ] **Step 3: Implement.** The spam-trap input sits off-screen, `tabIndex={-1}`, `autoComplete="off"`, labelled "Leave this empty".
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Add the contact intent form with mailto fallback and spam trap"`

---

### Task 11: The full 404

**Files:**
- Create: `src/lib/closest.ts`, `src/lib/closest.test.ts`, `src/pages/NotFound.test.tsx`
- Modify: `src/pages/NotFound.tsx`, `src/index.css`

**Interfaces:**
- Produces:
  - `knownPages(): { path: string; title: string }[]`: the six static pages, full projects and local posts (from `getPrerenderRoutes` plus titles).
  - `closestPages(path: string, n = 3): { path: string; title: string }[]`: score = Dice coefficient of character trigrams between the requested path's last segment and the candidate's last segment, plus 0.25 when the first segments match; highest first, ties by path; never the requested path itself.
  - `pathPieces(path: string): string[]`: the path split into readable pieces (segments, then on `-`, `_` and `.`), e.g. `/work/old-thing` → `["work", "old", "thing"]`.
  - NotFound keeps its `<h1>` and noindex. After mount (never on the server), it shows the pieces as struck-through tokens with "confidence 0.03", and a "Did you mean" list of `closestPages(pathname)` links plus "Back to the real site →".

- [ ] **Step 1: Write the failing tests.** `closest.test.ts`:

```ts
it('finds the page a typo meant', () => {
  expect(closestPages('/wrk')[0].path).toBe('/work');
  expect(closestPages('/abuot')[0].path).toBe('/about');
  expect(closestPages('/work/trafic-sign')[0].path).toBe('/work/traffic-sign-detection');
  expect(closestPages('/writing/etl-pipline')[0].path).toBe('/writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines');
});
it('returns three different pages', () => expect(new Set(closestPages('/x').map((p) => p.path)).size).toBe(3));
it('splits a path into pieces', () => expect(pathPieces('/work/old-thing')).toEqual(['work', 'old', 'thing']));
```

`NotFound.test.tsx`:

```tsx
it('hydrates 404.html at any path without a warning and describes that path', async () => {
  // container.innerHTML = render('/__missing__').html; spy console.error; hydrateRoot at '/work/trafic-sign'
  // no console.error; after mount the struck pieces read 'work', 'trafic', 'sign' and the first suggestion links to '/work/traffic-sign-detection'
});
```

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/lib/closest.test.ts src/pages/NotFound.test.tsx` fails with "Failed to resolve import ./closest".
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** `git add -A src && git commit -m "Show the 404 path as struck tokens with the closest real pages"`

---

### Task 12: Whole-site verification

**Files:** none new. This task fixes anything the checks find.

- [ ] **Step 1: Automated checks.** `npx vitest run` passes; `npx tsc -p tsconfig.app.json --noEmit` exits 0; `npm run lint` shows no errors in files this plan touched.
- [ ] **Step 2: Build.** `npm run build` prints `ok` for every route, `404.html`, `spa.html` and the four feeds.
- [ ] **Step 3: Browser.** `npm run preview:static`, a new Chrome tab at `http://localhost:4173`. By day and by night: Home (scroll to the closing doors), `/work`, `/work?area=automation`, a map dot by keyboard, `/work/propertyloop-fund-data-chatbot` (the diagram draws), `/about` (focus a box), `/contact?intent=project` (submit empty, then fill and check the mailto), `/writing`, a post (contents and progress bar), `/work/trafic-sign` (404 suggestions). `read_console_messages` shows nothing on any of them.
- [ ] **Step 4: Phones and tablets.** Create `scripts/check-layout.mjs`: headless Chrome over the DevTools protocol (Node's built-in `WebSocket`, no new dependency), `Emulation.setDeviceMetricsOverride` at widths 320–480 in 10 px steps plus 600, 768, 800, 981, 1024, 1280, 1440 and 1920 (mobile below 820), on every page above, and on Home at temperatures 0, 0.45, 0.85 and 1.3. It reports any page wider than the viewport and any word whose pieces (`.tok-word`, `.stw`) sit on different lines. Expected: `0 problem(s)`. The menu opens and closes at 360 and 800.
- [ ] **Step 5: Without JavaScript.** `curl -s localhost:4173/work | grep -c "Traffic-sign detection with YOLOv8"` ≥ 1, `curl -s localhost:4173/about | grep -c "Where the chatbots"` ≥ 1, `curl -s localhost:4173/contact | grep -c "Copy email"` ≥ 1, and the post HTML holds an `<h2 id=`.
- [ ] **Step 6: Wrap up.** Close the tab, stop the server, commit fixes, and show Krishna screenshots and how to run `npm run preview:static`. Nothing is pushed.

---

## Open content questions (ask Krishna; they don't block any task)

1. The post "My Freelance Journey: What Three Years of Working With International Clients Taught Me" says three years, while the résumé says freelancing since June 2025. Which is right, and should the title change?
2. Details for the brief projects (Strategic Layer, Thai chatbots, trip planner, automations, face swap): what it does, one result with its source, tools, links. Each one becomes a full case study with a diagram.
3. A form key (Web3Forms or similar) for the contact form, and a scheduling link for "Book a call", if wanted.
4. Can the PropertyLoop Loom demo be linked?

## Next plans

- **Plan 3:** Ask Krishna (index, engine, ⌘K palette, "Ask about this project", the 404's "ask me") and the Lab demos.
- **Plan 4:** polish and launch checks (motion pass, share images, fonts, axe, Lighthouse and the JS budget), then a content review with Krishna.
