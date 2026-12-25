# Portfolio Plan 3: Ask Krishna and the Lab — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ask Krishna, a question box that answers from Krishna's own site content with citations, plus three live Lab demos: tokenizer, RAG inspector and AEO/GEO page check. Everything runs in the visitor's browser.

**Architecture:**
- **Index:** a build-time script turns the profile, projects, posts, services and a curated FAQ into passages, written to `src/content/generated/ask-index.json`.
- **Engine:** a pure TypeScript module ranks passages with BM25 and builds extractive answers. Each sentence comes from a passage and cites it.
- **Loading:** the engine, the index and the o200k tokenizer are dynamic imports, fetched on first use. The palette and Lab UI are small React components in the main bundle.
- **Server rendering:** anything that depends on the browser (shortcut label, loaded data) appears after mount, so prerendered HTML and the first client render match.

**Tech Stack:** Vite 5, React 18.3, TypeScript (non-strict), Radix Dialog (already in `src/components/ui/dialog.tsx`), gpt-tokenizer (moves from devDependencies to dependencies, loaded lazily), Vitest + Testing Library. No other new dependencies, and no embedding model in v1.

**Spec:** `docs/superpowers/specs/2026-12-25-portfolio-redesign-design.md` §10 (header), §11 (Lab, case study, 404), §12 (Ask Krishna), §15, §17. Plans 1 and 2 are built on `main`. Rulings so far: `docs/superpowers/plans/2026-12-25-portfolio-plan-1-rulings.md` and `docs/superpowers/plans/2026-12-26-portfolio-plan-2-rulings.md`.

**Execution:**
- Native (Krishna's choice), on `main`, local commits only. Never push without asking.
- Commit with `GIT_AUTHOR_NAME="Krishna Dabhi" GIT_AUTHOR_EMAIL="143074274+KrishnaDabhi5@users.noreply.github.com"` and the same `GIT_COMMITTER_*`, using `git -c core.safecrlf=false`.
- End each commit message with the Co-Authored-By trailer.
- Many source files are CRLF. Edit with a script that keeps line endings, and never run prettier on repo files.

## Global Constraints

**Carried over from plan 2:**
- One `<h1>` per page. `npm run build` prints `ok` for every route.
- SSR safety: no `window`, `document`, `navigator`, `Date.now()` or `Math.random()` during render.
- No-JS readers get real content.
- Keyframes use the `kd-` prefix; colours come from the existing CSS variables.
- No horizontal scroll at any width `npm run check:layout` covers.
- The email appears only through `site.email`. The phone number never appears.

**Ask Krishna honesty (spec §12, §17):**
- Answers are extractive: every sentence shown is a sentence from a passage or curated FAQ answer, and carries a citation `[n]` that links to a real page.
- Below the threshold, the answer is exactly "That's not in my notes." with the link "Ask me directly →" to `/contact`.
- The trace says only what ran, for example `BM25 over 214 passages`. No "vector", "embedding" or "384-d" anywhere: v1 has no embeddings.
- **Nothing the visitor types leaves the page.** No `fetch`, `XMLHttpRequest`, `sendBeacon` or analytics call carries the question.
- The palette footer reads exactly: "Runs in your browser. Nothing you type leaves this page."

**Lab honesty:**
- Each demo carries a status chip: **live**, **replay** or **illustration**. All three here are **live**.
- The tokenizer shows real o200k_base ids. The page check says what it checks and that it reads pasted HTML, not URLs.

**Loading:**
- The engine, the index and the tokenizer encoding never sit in the entry chunk.
- The entry JS gzipped must not grow by more than 8 KB over the plan-2 baseline of 253 KB. The ≤ 180 KB target is plan 4's.
- **Keyboard:** Ctrl K (⌘K on Apple devices) opens Ask Krishna anywhere. Esc closes it. Focus is trapped while it's open and goes back to where it was.
- **Commands:** `npx vitest run`, `npx tsc -p tsconfig.app.json --noEmit`, `npm run build`, `npm run preview:static` (port 4173), `npm run check:layout`.

## Review Focus

1. **A question the notes can't answer** ("What's your favourite pizza?", "asdf", an empty box): "That's not in my notes." with the Contact link. It never stitches together low-scoring, unrelated sentences. Tests in Task 2.
2. **Nothing typed leaves the page:** spy on `fetch`, `XMLHttpRequest.prototype.open` and `navigator.sendBeacon` through a full ask. None is called with the question. Test in Task 3.
3. **The engine chunk fails to load** (offline, or a deploy swapped the chunk names): the palette shows "Couldn't load my notes." with the Contact link, not an endless spinner. Test in Task 3.
4. **Tokenizer input that isn't plain English** (emoji, Gujarati, Thai, 2,000+ characters): no crash. Byte-level pieces that aren't valid text on their own show as `�` plus their id. Words stay unbroken, and input is capped at 2,000 characters with a note. Test in Task 5.
5. **Page-check input that isn't clean HTML** (an empty box, plain text, JSON-LD that doesn't parse, 1 MB of HTML): no throw. Each check reports fail or warn with a reason. Test in Task 7.

---

## File Structure

| Path | Responsibility |
|---|---|
| `src/content/faq.ts` | Curated FAQ in Krishna's voice. Each answer sentence carries its source page. |
| `src/ask/types.ts` | `Passage`, `AskIndex`, `Hit`, `Answer`. |
| `src/ask/passages.ts` | `buildPassages()`: content → passages. Run only by the index script and tests. |
| `scripts/ask-index.ts`, `src/content/generated/ask-index.json` | `npm run ask-index`. The JSON is checked in, and a test keeps it in sync. |
| `src/ask/engine.ts` | `tokenize`, `buildIndex`, `search`, `answer`. Pure, with no DOM. |
| `src/ask/loadEngine.ts` | One cached dynamic import of the engine plus the index. |
| `src/components/ask/*` | `AskProvider` (context and shortcut), `AskPalette` (dialog), `AskButton` (header), `AskLink` (opens the palette with suggestions). |
| `src/lab/tokenize.ts` | Lazy o200k wrapper: `loadTokenizer()`, `pieces()`. |
| `src/lab/pageCheck.ts` | `checkPage(html)`: pure, uses `DOMParser`. |
| `src/components/lab/*` | `TokenizerPlayground`, `RagInspector`, `PageCheck`, `DemoCard`. |
| `scripts/check-budget.mjs` | Entry-chunk size and lazy-chunk checks. Runs at the end of `npm run build`. |

---

### Task 1: The curated FAQ and the passage index

**Files:**
- Create: `src/ask/types.ts`, `src/content/faq.ts`, `src/ask/passages.ts`, `scripts/ask-index.ts`, `src/content/generated/ask-index.json`, `src/ask/passages.test.ts`
- Modify: `package.json` (add `"ask-index": "vite-node scripts/ask-index.ts"`)

**Interfaces:**
- Consumes: `profile`, `projects`, `projectMeta`, `getLocalPosts`, `postHeadings`, `SERVICES`, `knownPages()` (from `src/lib/closest.ts`).
- Produces:
  - `type Source = { label: string; href: string }`
  - `type FaqEntry = { id: string; q: string; also: string[]; a: { text: string; source: Source }[] }`
  - `const FAQ: FaqEntry[]`
  - `type Passage = { id: string; kind: "faq" | "profile" | "project" | "post" | "service"; source: string; href: string; text: string; sentences?: { text: string; source: Source }[] }`. `sentences` is set only for FAQ passages.
  - `type AskIndex = { version: 1; passages: Passage[] }`
  - `buildPassages(): Passage[]`

**What becomes a passage:**
- **Profile:**
  - each bio paragraph, labelled "About" and linked to `/about`;
  - each experience entry (role, org and points joined), labelled "About · Experience" and linked to `/about#experience`;
  - education, labelled "About · Education";
  - skills, one passage per group;
  - certifications, as one passage.
- **Projects:**
  - for each project, one passage of title + summary + meta line + stack, with source = the title and href = `/work/<slug>` for full projects or `/work#<slug>` for brief ones;
  - for full projects only, one passage each for problem, built and result, with source "<title> · Problem/What I built/Result".
- **Posts:** each local post split at its `##` headings. One passage per section, with the heading text and its first 900 characters. Source = "<post title> · <heading>" and href = `/writing/<slug>#<heading id>`, where the id comes from `postHeadings`.
- **Services:** each `SERVICES` entry, with its own href.
- **FAQ:** one passage per entry. `text` is `q`, then `also`, then the answer text. `sentences` is `a`, and href is the first sentence's source.

**FAQ (10 entries):**
- Each sentence restates something already on the site and cites where it says so.
- Copy the facts. Don't add any.
- Entries:
  1. who-are-you
  2. open-to-work (remote roles, freelance, contract)
  3. rag-experience
  4. automation-experience
  5. search-visibility (Strategic Layer)
  6. sparkbeta
  7. education
  8. stack
  9. propertyloop (take-home task)
  10. how-to-contact (links `/contact`, never the email itself)

- [ ] **Step 1: Write the failing tests** in `src/ask/passages.test.ts`:

```ts
it('links every passage to a real page or a heading that exists', () => {
  const pages = new Set(knownPages().map((p) => p.path));
  for (const p of buildPassages()) {
    const [path, hash] = p.href.split('#');
    expect(pages.has(path) || path === '/work' || path === '/about', p.id).toBe(true);
    if (path.startsWith('/writing/') && hash) expect(postHeadings(getPost(path.slice(9))!.content).map((h) => h.id), p.id).toContain(hash);
  }
});
it('gives every FAQ sentence a source', () => FAQ.forEach((f) => f.a.forEach((s) => expect(s.source.href, f.id).toMatch(/^\//))));
it('never puts the email or a phone number in a passage', () => {
  const all = JSON.stringify(buildPassages());
  expect(all).not.toContain(site.email);
  expect(all).not.toMatch(/\+91|\d{5}\s?\d{5}/);
});
it('keeps ask-index.json in step with the content', () => expect(index).toEqual({ version: 1, passages: buildPassages() }));
it('has one passage per full-project section', () =>
  expect(buildPassages().filter((p) => p.id.startsWith('project:propertyloop-fund-data-chatbot')).map((p) => p.id))
    .toEqual(['project:propertyloop-fund-data-chatbot', 'project:propertyloop-fund-data-chatbot:problem', 'project:propertyloop-fund-data-chatbot:built', 'project:propertyloop-fund-data-chatbot:result']));
```

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/ask/passages.test.ts`. Expected: FAIL with "Failed to resolve import ./passages".
- [ ] **Step 3: Implement** the types, FAQ, `buildPassages` and the script, then run `npm run ask-index`.
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** "Build the Ask Krishna index from the site's own content and a curated FAQ"

### Task 2: The engine (BM25 and extractive answers)

**Files:**
- Create: `src/ask/engine.ts`, `src/ask/engine.test.ts`

**Interfaces:**
- Consumes: `AskIndex`, `Passage` (Task 1).
- Produces:
  - `tokenize(text: string): string[]`
    - Lowercase, split on anything that isn't a Unicode letter or digit.
    - Drop the stopwords listed in the file, and tokens under 2 characters.
    - Strip a trailing "s" from tokens over 3 characters.
  - `type Engine = { size: number; search(query: string, topK?: number): Hit[]; answer(query: string, opts?: { topK?: number; threshold?: number }): Answer }`
  - `buildEngine(index: AskIndex): Engine`
    - BM25 with k1 = 1.2 and b = 0.75.
    - `norm = score / Σ over unique query terms of idf(t) · (k1 + 1)`, clamped to [0, 1].
  - `type Hit = { passage: Passage; score: number; norm: number }`
  - `type Answer = { status: "answered" | "not-found"; via: "faq" | "passages" | null; sentences: { text: string; cite: number }[]; citations: { n: number; source: string; href: string }[]; hits: Hit[]; trace: string[] }`
  - `DEFAULTS = { topK: 3, threshold: 0.3 }`

**How `answer()` works:**
- Take the top-k hits. If the best `norm` is below the threshold, return `not-found` with no sentences.
- **FAQ answer:** if the best hit is an FAQ passage, its `sentences` become the answer (`via: "faq"`), with citations numbered by first appearance of each distinct source.
- **Stitched answer:** otherwise, for each hit at or above the threshold, take the one sentence with the most query-term overlap (ties: the earlier sentence). Skip duplicates, and cite each sentence's passage (`via: "passages"`).
- **Trace lines, in order:**
  1. `BM25 over ${size} passages`
  2. `Query terms: ${terms.join(", ")}`
  3. `Top ${k}: best score ${best.toFixed(2)} (threshold ${threshold.toFixed(2)})`
  4. Then `Answer: curated FAQ`, `Answer: ${n} sentences from ${m} passages`, or `Below the threshold: not in my notes`.

- [ ] **Step 1: Write the failing tests** (on the real `ask-index.json`):

```ts
const engine = buildEngine(index as AskIndex);
it('answers availability from the curated FAQ, citing Contact or About', () => {
  const a = engine.answer('Are you open to remote work?');
  expect(a).toMatchObject({ status: 'answered', via: 'faq' });
  expect(a.sentences[0].text).toMatch(/remote/i);
  expect(a.citations.every((c) => c.href.startsWith('/'))).toBe(true);
});
it('stitches a project answer from its own passages', () => {
  const a = engine.answer('traffic sign detection accuracy mAP');
  expect(a.status).toBe('answered');
  expect(a.citations.map((c) => c.href)).toContain('/work/traffic-sign-detection');
  expect(a.sentences.map((s) => s.text).join(' ')).toContain('95%');
});
it.each(['What is your favourite pizza topping?', 'asdf qwerty', '', '   '])('says "not in my notes" for %j', (q) => {
  const a = engine.answer(q);
  expect(a).toMatchObject({ status: 'not-found', via: null, sentences: [] });
  expect(a.trace.at(-1)).toBe('Below the threshold: not in my notes');
});
it('cites every sentence with a citation that exists', () => {
  const a = engine.answer('RAG chatbot real estate');
  a.sentences.forEach((s) => expect(a.citations.some((c) => c.n === s.cite)).toBe(true));
});
it('only quotes sentences that are in its passages', () => {
  const a = engine.answer('n8n automation Airtable Telegram');
  const all = (index as AskIndex).passages.map((p) => p.text).join(' ');
  a.sentences.forEach((s) => expect(all).toContain(s.text));
});
it('describes only what ran', () => {
  const t = engine.answer('PropertyLoop take-home').trace.join('\n');
  expect(t).toMatch(/^BM25 over \d+ passages/);
  expect(t).not.toMatch(/vector|embedding|384/i);
});
it('respects top-k', () => expect(engine.search('chatbot', 1)).toHaveLength(1));
```

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/ask/engine.test.ts`. Expected: FAIL to resolve `./engine`.
- [ ] **Step 3: Implement.** If a stated query misses because of the threshold, tune `DEFAULTS.threshold` and ledger the value, but never below 0.2. Pizza must stay `not-found`.
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** "Answer questions with BM25 and cited, extractive sentences"

### Task 3: The Ask Krishna palette

**Files:**
- Create: `src/ask/loadEngine.ts`, `src/components/ask/AskProvider.tsx`, `src/components/ask/AskPalette.tsx`, `src/components/ask/AskButton.tsx`, `src/components/ask/ask.test.tsx`
- Modify: `src/components/site/Layout.tsx` (wrap the site in `AskProvider`, render `AskPalette`), `src/components/site/SiteHeader.tsx` (add `AskButton` before the theme toggle), `src/index.css`

**Interfaces:**
- Consumes: `buildEngine`, `DEFAULTS`, `Answer` (Task 2).
- Produces:
  - `loadEngine(): Promise<Engine>`: `import("./engine")` plus `import("@/content/generated/ask-index.json")`. The promise is cached, and a failure clears the cache so the next open retries.
  - `useAsk(): { open(opts?: { suggestions?: string[]; query?: string }): void }`
  - `DEFAULT_SUGGESTIONS`: "What do you build?", "Are you open to remote work?", "Tell me about the RAG chatbots", "How do I hire you?"

**The palette:**
- A Radix Dialog titled "Ask Krishna", containing:
  - a text input labelled "Your question" and a submit button "Ask";
  - the suggestions as buttons (the defaults, or those passed to `open`);
  - while loading, "Loading my notes…"; if loading fails, "Couldn't load my notes." with "Ask me directly →" to `/contact`.
- **The answer** (`role="region" aria-label="Answer"`):
  - the trace lines in mono, then the top hits, each with its source label and a score bar (`norm` as width);
  - then the sentences, each followed by a citation link `[n]` to its href;
  - the sentences type out word by word (no typing with reduced motion);
  - a `not-found` answer shows exactly "That's not in my notes." and "Ask me directly →".
- Clicking a citation closes the palette and navigates. The footer text is fixed (see Global Constraints).

**Opening and the header button:**
- **Shortcut:** `keydown` on `window`. Ctrl+K, or Meta+K on Apple platforms, calls `preventDefault` and toggles the palette. The listener is added in an effect.
- **Header button:**
  - the text "Ask Krishna" plus a `<kbd>` that renders only after mount: "⌘K" when `navigator.platform` or the user agent says Mac, iPhone or iPad, otherwise "Ctrl K";
  - below 980 px, an icon button labelled "Ask Krishna".

- [ ] **Step 1: Write the failing tests** in `ask.test.tsx`. Render App in MemoryRouter.

```tsx
it('opens with Ctrl+K, answers a suggestion with citations, and closes with Esc back to the button', async () => {
  // at('/'); fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
  // dialog 'Ask Krishna' visible; click suggestion 'Are you open to remote work?'
  // findByRole('region', { name: 'Answer' }) contains a link named '[1]' with href starting '/'
  // keyboard Escape → dialog gone; document.activeElement is the header 'Ask Krishna' button after opening from it
});
it('says "not in my notes" with a Contact link', async () => { /* type 'favourite pizza', Ask → text "That's not in my notes." + link "Ask me directly →" href /contact */ });
it('sends nothing the visitor typed anywhere', async () => {
  // spy fetch, XMLHttpRequest.prototype.open, navigator.sendBeacon; ask 'secret-question-xyz'
  // none called with an argument containing 'secret-question-xyz'
});
it('shows an error instead of a spinner when the notes fail to load', async () => {
  // vi.mock('@/ask/loadEngine', () => ({ loadEngine: () => Promise.reject(new Error('offline')) }))  (separate file: ask-offline.test.tsx)
  // open → findByText("Couldn't load my notes.") and link 'Ask me directly →'
});
it('renders no shortcut label on the server', () => expect(renderToHtml('/').html).not.toMatch(/Ctrl K|⌘K/));
it('keeps the footer promise', async () => { /* open → getByText('Runs in your browser. Nothing you type leaves this page.') */ });
```

- [ ] **Step 2: Run them to confirm they fail.** `npx vitest run src/components/ask`. Expected: FAIL, because there's no dialog.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests.** `npx vitest run` passes, and the existing hydration tests still show no console errors.
- [ ] **Step 5: Commit.** "Add Ask Krishna: a cited answer palette that runs in the browser"

### Task 4: Ask entry points on case studies and the 404

**Files:**
- Create: `src/components/ask/AskLink.tsx`, `src/components/ask/suggestions.ts`, `src/components/ask/suggestions.test.ts`
- Modify: `src/pages/CaseStudy.tsx` (a section after Stack: h2 "Questions?" and `AskLink` "Ask about this project"), `src/pages/NotFound.tsx` (an `AskLink` "Or ask me where it went"), `src/routes.test.tsx` or the existing page tests

**Interfaces:**
- Produces:
  - `suggestionsFor(project: Project): string[]`, returning exactly three: `What did you build for ${shortTitle}?`, `What stack did ${shortTitle} use?` and `What was the result of ${shortTitle}?`. `shortTitle` is the client name when shown, otherwise the title.
  - `AskLink({ suggestions?, children })`: a `<button>` that calls `useAsk().open({ suggestions })`. On the server it renders as a button too, with no `href` and no JS-only text.

- [ ] **Step 1: Write the failing tests:**
  - `suggestionsFor(getProject('strategic-layer-ai-search')!)[0]` is "What did you build for Strategic Layer?".
  - On `/work/traffic-sign-detection`, clicking "Ask about this project" opens the dialog with a suggestion button containing "Traffic-sign detection with YOLOv8".
  - On a 404, "Or ask me where it went" opens the dialog.
- [ ] **Step 2: Run them to confirm they fail.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** "Open Ask Krishna from case studies and the 404"

### Task 5: Lab page and the tokenizer playground

**Files:**
- Create: `src/lab/tokenize.ts`, `src/lab/tokenize.test.ts`, `src/components/lab/DemoCard.tsx`, `src/components/lab/TokenizerPlayground.tsx`, `src/pages/Lab.test.tsx`
- Modify: `src/pages/Lab.tsx`, `package.json` (move `gpt-tokenizer` to dependencies), `src/index.css`

**Interfaces:**
- Produces:
  - `loadTokenizer(): Promise<{ encode(text: string): number[]; decode(ids: number[]): string }>`: a cached `import("gpt-tokenizer/encoding/o200k_base")`.
  - `pieces(ids: number[], decode): { id: number; text: string; startsWord: boolean }[]`
    - `text` is `decode([id])`. A piece that decodes to invalid text shows as "�".
    - `startsWord` is true for the first piece and for any piece whose text begins with whitespace.
  - `MAX_CHARS = 2000`
  - `DemoCard({ id, status: "live" | "replay" | "illustration", title, intro, children })`: a section with an h2, the status chip and its anchor id.

**The Lab page:**
- Title "Lab" and the lede "Small things that run in your browser. Each one says whether it's live, a replay or an illustration."
- Three `DemoCard`s: `#tokenizer` "Tokenizer playground", `#rag-inspector` "RAG inspector", `#page-check` "AEO/GEO page check". Tasks 6 and 7 fill the last two. Until then they show "Coming in this release".

**The playground:**
- A textarea, labelled "Text to tokenize", prefilled with "I turn coffee into agents that run your Mondays."
- The tokens, grouped by word in `nowrap` groups like the hero, with alternating `--tk1..3` colours. Each token shows its id below it.
- The stats line `${count} tokens · ${chars} characters · ${(chars / count).toFixed(1)} characters per token`.
- Above `MAX_CHARS`, the input is cut, with the note "Showing the first 2,000 characters."
- The encoder loads after mount. Until then, "Loading the o200k tokenizer…".

- [ ] **Step 1: Write the failing tests:**
  - **tokenize.test:** on "Hello world 👋 નમસ્તે ไทย", the pieces' ids equal `encode(...)` from `gpt-tokenizer/encoding/o200k_base`, and joining every piece except the "�" ones gives no `undefined`. `startsWord` is true at index 0.
  - **Lab.test:**
    - the page has one h1 "Lab", the three h2s, and three "live" chips (Tasks 6 and 7 replace "Coming in this release");
    - after the encoder loads, the stats line for the default text matches `/^\d+ tokens · 48 characters/`;
    - typing 2,500 characters shows "Showing the first 2,000 characters.".
- [ ] **Step 2: Run them to confirm they fail.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** "Add the Lab page and a live o200k tokenizer playground"

### Task 6: RAG inspector

**Files:**
- Create: `src/components/lab/RagInspector.tsx`
- Modify: `src/pages/Lab.tsx`, `src/pages/Lab.test.tsx`, `src/index.css`

**Interfaces:**
- Consumes: `loadEngine`, `Engine`, `DEFAULTS` (Tasks 2 and 3).

**The inspector:**
- A question input, prefilled with "Tell me about the RAG chatbots", with suggestion chips from `DEFAULT_SUGGESTIONS`.
- A "Top-k" slider (1–8, default `DEFAULTS.topK`) and a "Threshold" slider (0–1, step 0.05, default `DEFAULTS.threshold`). Both use native range inputs with visible values.
- The ranked passages: rank, source label linked to its href, `score` (2 decimals) and `norm` as a bar, with a vertical marker at the threshold. Passages below the threshold are dimmed and labelled "below threshold".
- The answer exactly as the palette would give it, then the trace.
- It updates live as the sliders move, and uses the same engine instance as the palette.

- [ ] **Step 1: Write the failing tests** in Lab.test:
  - after load, the default question lists `DEFAULTS.topK` ranked passages;
  - setting Top-k to 1 lists exactly one;
  - setting the threshold to 1 shows "That's not in my notes.";
  - the trace's first line matches `/^BM25 over \d+ passages$/`.
- [ ] **Step 2: Run them to confirm they fail.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** "Add the RAG inspector to the Lab"

### Task 7: AEO/GEO page check

**Files:**
- Create: `src/lab/pageCheck.ts`, `src/lab/pageCheck.test.ts`, `src/components/lab/PageCheck.tsx`
- Modify: `src/pages/Lab.tsx`, `src/pages/Lab.test.tsx`, `src/index.css`

**Interfaces:**
- Produces:
  - `type Check = { id: CheckId; label: string; status: "pass" | "warn" | "fail"; detail: string; fix?: string }`
  - `checkPage(html: string, parse: (html: string) => Document = (h) => new DOMParser().parseFromString(h, "text/html")): Check[]`, in this order:

| id | pass | otherwise |
|---|---|---|
| `title` | one `<title>`, 10–60 chars | fail if missing; warn if outside 10–60 |
| `description` | meta description 50–160 chars | fail if missing; warn if outside |
| `h1` | exactly one `<h1>` | fail |
| `headings` | no skipped level (h2 → h4) | warn, naming the first skip |
| `canonical` | `<link rel="canonical">` with an absolute http(s) URL | fail |
| `robots` | no `noindex` in meta robots | warn "This page asks not to be indexed." |
| `lang` | `<html lang>` set | warn |
| `open-graph` | og:title, og:description and og:image all present | warn, listing the missing ones |
| `json-ld` | at least one `application/ld+json` that parses; detail lists its `@type`s | fail if missing; fail "doesn't parse" naming the block |
| `faq` | FAQPage or HowTo in JSON-LD | warn (optional): "Answer engines quote FAQ and HowTo markup." |
| `alt` | ≥ 90% of `<img>` have non-empty alt, or there are no images | fail, with the count missing |
| `content` | ≥ 300 words of text in `<main>` (or `<body>`) | warn, with the count |

**The UI:**
- A textarea labelled "Page HTML", plus buttons "Check" and "Use this page's HTML". The second fills the box with `document.documentElement.outerHTML` and runs only after a click.
- A note: "Paste the HTML. Browsers can't fetch other sites' pages, so URLs won't work."
- The results as a list with a pass/warn/fail chip, the detail and the fix, plus a summary line "`${pass}` passed · `${warn}` to improve · `${fail}` to fix".

- [ ] **Step 1: Write the failing tests:**
  - `GOOD` is a fixture string with every check satisfied, including FAQPage JSON-LD and 300+ words. Every status is `pass`.
  - `checkPage('')` returns 12 checks with `title`, `h1`, `canonical` and `json-ld` at `fail`, and doesn't throw.
  - `checkPage('just text')` doesn't throw.
  - A JSON-LD block `{bad json` gives `json-ld` `fail` with detail matching `/doesn't parse/`.
  - `<h2>` followed by `<h4>` gives `headings` `warn` with detail containing "h2 → h4".
  - 1 MB of repeated `<p>` doesn't throw and stays under 1 s.
  - The UI: after pasting `GOOD` and clicking Check, it shows "12 passed · 0 to improve · 0 to fix".
- [ ] **Step 2: Run them to confirm they fail.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests.** `npx vitest run` passes.
- [ ] **Step 5: Commit.** "Add the AEO/GEO page check to the Lab"

### Task 8: Verification and the loading budget

**Files:**
- Create: `scripts/check-budget.mjs`
- Modify: `package.json` (append `&& node scripts/check-budget.mjs` to `build`), `scripts/check-layout.mjs` (add `/lab`, `/work/strategic-layer-ai-search` and `/work/thai-real-estate-chatbots` to its pages; open the palette at 360 and 1280 and check there's no overflow and Esc closes it)

**What `check-budget.mjs` checks:**
- Reads the `<script type="module">` and `modulepreload` JS that `dist/index.html` loads up front, and sums their gzipped size.
- Fails if the sum is over 261 KB (the 253 KB baseline + 8 KB).
- Fails if any entry chunk contains `"version":1,"passages"` (the index) or the o200k encoder.
- Fails unless at least one other chunk in `dist/assets` contains each of them.
- Prints `budget ok: <n> KB entry (gzip)`.

- [ ] **Step 1: Automated checks.** `npx vitest run` passes. `npx tsc -p tsconfig.app.json --noEmit` exits 0. `npm run lint` shows no errors in files this plan touched.
- [ ] **Step 2: Build.** `npm run build` prints `ok` for every route and `budget ok`.
- [ ] **Step 3: Layout.** `npm run preview:static`, then `npm run check:layout`. Expected: `0 problem(s)`.
- [ ] **Step 4: Browser pass** (Claude in Chrome, or headless Chrome if it isn't connected), by day and by night:
  - Ctrl K from Home, then a suggestion and a cited answer; click a citation;
  - "Ask about this project" on a case study, and the 404's ask link;
  - all three Lab demos, including a pasted page.

  The console stays clean on all of them. Take screenshots for Krishna.
- [ ] **Step 5: Commit fixes.** Nothing is pushed.

---

## Open content questions (answered 2026-12-25)

Krishna's answers: the FAQ approach is fine (they read it before launch), the four suggestions are right, and "do what fits best" for the next Lab demo, so it's the BANT lead scorer, after launch.

The original questions:

1. **FAQ wording:** the 10 answers restate the site. Krishna should read them once, since they speak in Krishna's voice.
2. **Default suggestions:** are these the four questions recruiters and clients ask most? If not, which?
3. **Lab backlog** (spec §11): BANT lead scorer, an automation replay, or YOLO in the browser. Which one first, after launch?

## Next plans

- **Plan 4:** polish and launch checks.
  - Route-level code splitting to reach the 180 KB entry budget.
  - Motion pass, share images, self-hosted fonts.
  - axe, Lighthouse and a link check.
  - A content review with Krishna.
