# Plan 2 (Pages): decisions, fixes and deferred items

Decisions made while building `2026-12-26-portfolio-plan-2-pages.md` natively on `main` (commits after 193ff79), copied from the execution ledger. Each says what was decided, why, and what it costs if wrong.

Three task-time decisions were later changed by the final review's fix pass, and are marked *(superseded)*:
- **Task 4, page fade:** keyed on `location.key`; it now keys on the path.
- **Task 5, scroll on a query-only change:** now skips any REPLACE navigation instead.
- **Task 7, 3 s reveal fallback:** now runs only until the app has started.

## Rulings

- Task 1: Ruling: the one-off converter was scripts/posts-to-markdown.ts run with vite-node (not .mjs) so it could import posts.ts and slugify directly; deleted before the commit as planned — cost if wrong: none.
- Task 1: Ruling: two layouts needed two rules — five posts put one paragraph per line with " " lines before headings (heading = line after a " " line, every line its own paragraph); three use blank-line blocks (heading = lone line ≤ 80 chars not ending . : , ;). Hand fixes: the ML post's "1. Load dataset … 6." became a numbered list, YOLOv8's "1. Pros / 2. Cons" became ### sub-headings. No wording changed; "•" lines became "- " list items — cost if wrong: a heading level or list marker to adjust.
- Task 1: Ruling: posts.ts still exports `posts` (local Markdown + Medium) for the existing tests and redirects; a Markdown post missing a token count throws at load ("run npm run tokens") — cost if wrong: none.
- Task 2: Ruling: the Medium post's real title is "Let’s talk about NLP" (curly apostrophe), not the plan's "Let's Talk About NLP"; the test reads it from posts.ts — cost if wrong: none.
- Task 2: Ruling: added formatDate("2026-05-20") → "20 May 2026" (tested) for the meta line — the plan said "<date>" without a format; fixed English names keep server and browser identical — cost if wrong: date style only.
- Task 2: Ruling: while a search or tag filter is active the featured card hides and the featured post joins the list — otherwise "power bi" would show the ETL card above one Power BI row — cost if wrong: none.
- Task 2: Ruling: rows carry title, meta and tags (no excerpt); the featured card carries the excerpt (postDescription, 240 chars). SearchBar.tsx and TagFilter.tsx were deleted with PostCard and NewsletterCard, since nothing else used them — cost if wrong: none.
- Task 3: Ruling: the post meta line reuses postMeta() from Task 2's PostRow, and the breadcrumb date uses formatDate — one format for the date everywhere — cost if wrong: none.
- Task 3: Ruling: ReadingProgress tracks #post-body (the article text, not the whole page) and renders nothing until mounted, so prerendered and hydrated HTML match — cost if wrong: none.
- Task 3: Ruling: ### sub-headings (YOLOv8's Pros/Cons) are not in the contents list — the plan's postHeadings reads "## " lines only — cost if wrong: two sub-sections without contents links.
- *(superseded)* Task 4: Ruling: the page fade runs only for pages opened from a link, never the first page (Layout compares location.key with the first key; tested) — fading the prerendered first page would hide its text for 220 ms and delay the largest paint — cost if wrong: none.
- Task 4: Ruling: the title caret has its own class (stream-title__caret), not the hero's "caret", whose later .js rule would override its blink-twice-then-fade animation — cost if wrong: none.
- Task 4: Ruling: LegacyPostRedirect's "Opening the post on Medium…" keeps a plain h1 — a hand-off page seen for a moment, not one of the plan's eight pages — cost if wrong: none.
- Task 5: Ruling: projectYear and projectOutcome live in workFilters.ts next to the filters (the plan listed them under both files); Task 8 imports projectOutcome from "@/content/workFilters"; KIND_LABELS is now exported from projects.ts for the kind chips — cost if wrong: none.
- *(superseded)* Task 5: Ruling: Layout no longer scrolls when only the query string changes (tested: "keeps the scroll position when only the query string changes") — each chip press rewrites ?area= with a REPLACE navigation, which the plan-1 scroll rule would have sent to the top — cost if wrong: none.
- Task 5: Ruling: a "Clear filters" button sits in the kind group and the filters re-read the URL on every search change, so Back/Forward through filter states stays in sync; brief projects' outcome line is their summary — cost if wrong: none.
- Task 6: Ruling: "same-area" means sharing any area (projects can list several), matching filterProjects — cost if wrong: the similarity/topic decision could flip once projects list more areas.
- Task 6: Ruling: fewer than 3 projects, or a degenerate second eigenvalue, falls back to topic layout (tested with 2 projects) — MDS needs at least 3 points — cost if wrong: none.
- Task 6: Ruling: six --area-* colours per theme (day dark, night light), each measured at 5.4–6.4:1 on cream and 8.9–10.8:1 on espresso, above the plan's 3:1 — cost if wrong: none.
- Task 6: Ruling: the preview card is a sibling of its dot, shown on hover of the dot's item or :focus-visible of the dot, flipping left when the dot is right of 62%; it stays in the DOM so aria-describedby always has text — cost if wrong: a card could clip at the map's edge on narrow tablets.
- Task 7: Ruling: diagram labels checked against each project's own text before use (summary, body, metrics) — all six plan diagrams restate it; no new facts — cost if wrong: none.
- Task 7: Ruling: diagrams merge into the project list by slug before the schema parses it (withDiagrams), so a bad diagram or an unknown slug fails the build — cost if wrong: none.
- Task 7: Ruling: easeOutCubic now lives in lib/motion.ts for MetricCount; ProofStrip keeps its own identical copy (no churn in a plan-1 component) — cost if wrong: two copies of one line.
- Task 7: Ruling: the "final values in HTML" check renders through entry-server, not jsdom — jsdom's observer stub starts the count at once, so the DOM shows "~0%" mid-count; the prerendered HTML is the real claim — cost if wrong: none.
- *(superseded)* Task 7: Ruling: Reveal sections hidden under .js get a CSS fallback animation that shows them after 3 s if the script never marks them (plan 1's deferred minor applies to whole case-study text here, so it is handled at the source) — cost if wrong: none.
- Task 7: Ruling: public links (demo, repo) moved into the header as the plan's page order says; each step gets a 01–04 marker; "Next project" uses the door style — cost if wrong: layout only.
- Task 8: Ruling: the door links moved into a shared Doors component used by the hero and the closing band (same markup, so the hero tests are unchanged) — cost if wrong: none.
- Task 8: Ruling: each Selected work card is one link wrapping its area, title, outcome and a call to action ("Read the case study" / "See it in my work"); the closing band adds one line from profile.availability ("open to remote AI engineer roles, contracts and freelance projects") — cost if wrong: wording.
- Task 8: Ruling: under reduced motion the card and tile hover lifts and arrow nudges are off (plan 1's deferred minor about door hovers still stands for the hero doors) — cost if wrong: none.
- Task 9: Ruling: on About each box gets a transparent button over it (aria-label "label: note"); the visible tag and note are aria-hidden so screen readers hear each box once; the hero variant stays aria-hidden and high priority (tested) — cost if wrong: none.
- Task 9: Ruling: the About intro is a two-column grid (bio | portrait up to 480–520 px) in a 1180 px page whose later sections stay 820 px wide; it stacks under 980 px — cost if wrong: layout only.
- Task 9: Ruling: the old "Hiring? Get in touch →" link under Experience was removed, since the new Hiring box carries "Talk about a role" and the résumé link — cost if wrong: one fewer path to Contact from the top of About.
- Task 10: Ruling: the page opens with "Something else" selected until ?intent= is read after mount — the prerendered HTML has no query, so any other default would flash or mismatch on hydration — cost if wrong: a visitor arriving without ?intent= sees the shortest form first, one click to change.
- Task 10: Ruling: the form-service POST uses the human field labels ("Timeline", "Role title") as keys and never sends the trap field — the email Krishna receives reads like the mailto body — cost if wrong: a form service that expects fixed keys would need a rename map.
- Task 10: Ruling: a filled spam trap shows the same thanks message as a real send — telling a bot it was caught helps it adapt — cost if wrong: a human who autofilled the hidden field (unlikely; autoComplete off, tabIndex -1) believes the message went.
- Task 10: Ruling: the error summary takes focus on a failed submit and each field gets aria-invalid + aria-describedby — the plan named role=alert; focus is added so keyboard users land on the list — cost if wrong: none expected.
- Task 11: Ruling: the menu marks nothing current on paths without their own HTML (new SiteNavLink + isPrerenderedPath in src/prerender/routes.ts) — Review Focus 1's test found that 404.html, built at a placeholder, hydrated at /work/old-thing with "Work" aria-current only on the client (a real hydration warning); the 404 isn't the Work page anyway — cost if wrong: a visitor on a broken /work/ link loses the section highlight.
- Task 11: Ruling: knownPages titles brief projects too but only lists prerendered paths, so suggestions never point at a brief project (no page) — cost if wrong: none; brief projects are reachable from /work.
- Task 11: Ruling: the requested path is URI-decoded (safely) before matching and splitting, and "/" counts as the segment "home" — cost if wrong: an odd encoded path gets odd pieces; it is already a 404.
- Task 12: Ruling: removed the diagram's SVG <title> rather than loosening scripts/check-dist.mjs — the svg is already named by its figcaption via aria-labelledby, and the <title> only added a hover tooltip and a second <title> in the page — cost if wrong: none for screen readers; one less tooltip.
- Task 12: Ruling: check-layout treats the 404 page's own "status of 404" console line as expected — the browser logs it for any 404 document — cost if wrong: a different 404 resource on that page is still reported (the filter matches only the page's own URL).
- Task 12: Ruling: added a "diagram scrolls at >=1000px" rule to check-layout and widened diagrams up to 880px past the text column on laptops — the PropertyLoop diagram (860px) was cut off with a bare scrollbar at 1280 — cost if wrong: diagrams sit slightly wider than the text on laptops; phones still scroll them.
- Task 12: Ruling: Step 3's browser pass ran in headless Chrome (Claude in Chrome was not connected): console clean on all 9 pages by day and night, real Tab key reaches a map dot and shows its preview, contact empty-submit shows the summary; mailto opening is covered by unit tests, not clicked — cost if wrong: an email-app handoff bug would show only on a real device.
- Task 12: Ruling: added an npm script "check:layout" — convenience; no dependency — cost if wrong: none.
- Final: Ruling: re-graded Minor 4 (Home/map card for PropertyLoop without "take-home task") to Important — spec §17 honesty: a recruiter reading the Home card would take it as client work — cost if wrong: one extra meta line per card.
- Final: Ruling: re-graded Minor 3 ("Goes straight to my inbox" with no form key) to Important — the note is false for every visitor today — cost if wrong: none.
- Final: Ruling: reviewer's "declined to judge" items — the spam-trap thanks, "two working days", the 2022-vs-June-2025 freelance date, the n8n demo link, no-JS form submit, hard-coded tags — are left as they are and go to Krishna as content questions; only Krishna can confirm a reply promise or a date — cost if wrong: a recruiter notices a date mismatch.

## Final review

A fresh reviewer read the whole range. Verdict: "With fixes" (0 Critical, 6 Important, 10 Minor). Two Minors were re-graded to Important on honesty grounds. Each fix was verified by a test or a `check-layout` rule that failed first.

- Final: fixed I4 first filter press blinks the Work page (fade now keys on pathname) — Layout.test "does not fade the page when only the query string changes" RED→GREEN, suite 179/179
- Final: fixed M5/M6 scroll rule: skip REPLACE instead of "query-only" (menu Work from a filtered page goes to top; chip on /work#slug stays) — Layout.test "still opens a new page at the top after filtering on /work" RED→GREEN, suite 179/179
- Final: fixed I5 dimmed brief-project dots did nothing (now clear filters, then scroll to the row) — Work.test "clears the filters when a dimmed brief-project dot is opened" RED→GREEN, suite 179/179
- Final: fixed M4→I PropertyLoop card without its take-home context (Home cards show projectMeta; map cards show p.context) — Home.test "says on the Home card that PropertyLoop was a take-home task" RED→GREEN, suite 179/179
- Final: fixed M3→I contact note promised the inbox without a form key — Contact.test "does not promise the inbox when the form opens the email app" RED→GREEN, suite 179/179
- Final: fixed I1 #targets hidden under the sticky header (html scroll-padding-top 96px; h2-only rule removed) — check-layout "anchor" rule RED (8 cases, title at 0px vs header 77px) → GREEN
- Final: fixed I2 /work sideways scroll at 601–680px — cause was the map plane's min-height transferred through aspect-ratio to a 640px min-width (not only the hidden cards); min-height dropped, hidden cards now display:none — check-layout widths 610–740 RED (sw 664) → GREEN
- Final: fixed I3 "What I do" two columns on phones (600px rule now after the 980px block) — check-layout "cramped" rule RED (72 cases) → GREEN
- Final: fixed I6 reveals switched themselves on after 3 s (fallback only under .js:not(.hydrated); main.tsx adds "hydrated") — check-layout "reveal" rule RED (4 sections) → GREEN

## Deferred minors

- contact errors stay after switching intent (e.g. "Please pick a timeline" on the role form).
- "Copied" shows when navigator.clipboard is missing; a refused copy shows nothing.
- /Work, /About (capitalised) may serve 404 HTML on Vercel that hydrates into the real page; /%E0%A4%A logs repeated router decode warnings (page still shows).
- map dots still grow on hover with reduced motion.
- no UI test for a valid contact submit (mailto), the filled trap through the UI, or keyboard activation of a map dot.
- post heading ids come from a counter changed during render; StrictMode would shift them.
- map dot positions carry long floats (21.099999999999998%) in the HTML.
- three files export helpers beside components (react-refresh lint warnings): MetricCount, PostRow, CaseStudy.
