# Plan 3 (Ask Krishna and the Lab): rulings

Built on main on 2026-12-25. Krishna then asked for a lighter process ("it's just a portfolio website"), so after Task 7 the full layout sweep, the separate final reviewer and the loading-budget script were skipped. Unit tests (261) and the build pass; headless-Chrome screenshots of every new screen, by day and by night, showed no console errors.

## Decisions made during the build

- **Task 0:** Krishna answered "do what fits best" for the next Lab demo — chose the BANT lead scorer (on the résumé, rule-based, runs in the browser), after launch; not in this plan — cost if wrong: a different demo next.
- **Task 1:** passage hrefs to About use its real anchors (#experience, #skills-title, #certs-title) and education points to #experience, where it is shown — the plan said "About · Education" without an anchor — cost if wrong: none.
- **Task 1:** FAQ sentences are rephrased into first person from the site's own text (e.g. the profile's "Open to remote full-time roles…" becomes "I'm open to…"); facts unchanged, each with its source; the test checks sources, Krishna reads the wording before launch — cost if wrong: a wording change.
- **Task 1:** the test accepts query strings in hrefs (the services link to /work?area=…) and checks the path part — cost if wrong: none.
- **Task 2:** fixed two Task 1 passage flaws found while splitting sentences (an empty meta line left ". ", post list items ran together without sentence ends) — test-first, index regenerated — cost if wrong: none.
- **Task 2:** in a stitched answer an FAQ passage is quoted by its answer sentences, never its question/also lines (test "never quotes an FAQ question") — the plan said "the one sentence with the most overlap" of the passage — cost if wrong: none; questions are not answers.
- **Task 2:** added filler verbs (know, known, familiar, worked, used, using, ever) to the stopwords, and "Where are you based?" / "location and time zone" to the open-to-work FAQ's also-list — "Have you worked with LangChain?" fell below 0.3 and "based" matched "content-based" — threshold stays 0.30 — cost if wrong: a question hinging on those verbs ranks by its other words.
- **Task 2:** query terms the index has never seen still count in the norm's denominator, so "Do you know Kubernetes?" scores 0 instead of matching on a stray word — cost if wrong: a question padded with unknown words can fall below the threshold.
- **Task 2:** added tests beyond the brief: tokenizer output, threshold ≥ 0.2, the four suggested questions all answered, the two misses above — cost if wrong: none.
- **Task 3:** words type out through CSS animation delays on spans already in the page, not a timer that adds them — screen readers and tests get the whole answer at once; reduced motion turns the animation off — cost if wrong: none.
- **Task 3:** the dialog is opened from code, not a Radix Trigger, so the provider records what had focus at open time and the palette returns focus there on close (Radix alone left focus on <body>) — cost if wrong: none.
- **Task 3:** the palette renders only after mount — closed, it has nothing to prerender, and Radix's layout effects only warn on the server (warnings 211 → 112; the remainder are the existing phone menu's) — cost if wrong: none.
- **Task 3:** the header button's accessible name is "Ask Krishna" (aria-label) with aria-keyshortcuts for the shortcut, so the name doesn't change after mount — cost if wrong: none.
- **Task 3:** added tests beyond the brief (Ctrl+K toggles closed, citation click closes and navigates, trace + top passages shown, shortcut label appears after mount, loadEngine caches) — cost if wrong: none.
- **Task 4:** a project without a shown client gets "How did you build <title>?" as its first suggestion instead of "What did you build for <title>?", which reads wrong for a personal project — cost if wrong: a wording change.
- **Task 4:** test added that every suggestion on every full case study is answered, plus one that no answer quotes a title or heading back; both exposed weak answers, fixed in the engine: titles/headings now live only in `source` (still searched), sentence choice is by idf-weighted overlap on the query words that aren't the passage's own title, and built/building/builds fold to build — cost if wrong: none.
- **Task 4:** a query whose word set equals an FAQ phrasing (question or also-line) gets that FAQ entry first, with the trace line "Matched a curated question" between the query terms and the top-k line (the plan's trace list had four lines) — "What do you build?" had slipped to stitched passages after the build/built fold — cost if wrong: none.
- **Task 4:** the case-study button uses its own pill style (.ask-cta) rather than .door, a 260px card — cost if wrong: a style change.
- **Task 5:** "characters" means code points (👋 is one), for the stats line and the 2,000 cap, and the cap never splits an emoji — the plan did not say; my first test guess (17) was wrong, the real count is 18 — cost if wrong: counts differ from String.length on emoji.
- **Task 5:** the RAG inspector and page-check cards carry their final "live" chip from this task with a "Coming in this release." placeholder, as the plan's Lab test expects; Tasks 6–7 fill them before anything is pushed — cost if wrong: none, nothing is deployed between tasks.
- **Task 5:** a word's tokens sit in an inline-flex group that wraps only when the word is wider than the box, so normal words stay whole and a 2,000-character word without spaces cannot scroll the page sideways — cost if wrong: none.
- **Task 5:** added tests beyond the brief (emoji and non-Latin input in the page, the tokenizer loads once, the prerendered page shows the loading note) and updated package-lock.json by hand to match the dependency move (two lines, no network) — cost if wrong: none.
- **Task 6:** a curated FAQ match keeps its real BM25 score (Task 4 had forced it to 1) and is moved to the front only when that score clears the threshold — otherwise threshold 1 would still answer, and the inspector would show a score nobody computed — cost if wrong: none.
- **Task 6:** the answer view (typed sentences, "not in my notes") moved into AnswerView.tsx and is shared by the palette and the inspector, so the inspector shows the answer "exactly as the palette would" — cost if wrong: none.
- **Task 6:** the question box updates the answer as you type, like the sliders (the plan said the sliders update live and was silent on the box) — cost if wrong: none; the engine is cheap.
- **Task 6:** each ranked passage shows the raw BM25 score and the normalised score; the bar and threshold marker use the normalised one, since that is what the threshold compares — cost if wrong: none.
- **Task 7:** the 1 MB test times checkPage's own work on a pre-parsed document (the parser is injectable, as the interface allows) and separately checks that parsing 1 MB from a string doesn't throw — jsdom's parser alone takes ~545 ms, and a browser parses 1 MB in milliseconds — cost if wrong: a slow parser in some browser goes unmeasured.
- **Task 7:** words are counted per text node with a TreeWalker that skips script/style/noscript/template, instead of cloning the body (289 ms on 1 MB in jsdom) or joining textContent (which glued words across element boundaries) — cost if wrong: a word split across inline tags ("Hel<b>lo</b>") counts as two.
- **Task 7:** beyond the plan's table: several <title> elements warn; googlebot noindex counts as noindex; JSON-LD @types are collected from @graph and nested objects; a block that parses but names no @type still passes json-ld with that said — cost if wrong: small differences in what passes.
- **Task 7:** the GOOD fixture lives in pageCheck.fixture.ts, shared by the checker tests and the Lab test (importing it from a test file would run those tests twice) — cost if wrong: none.

## Skipped or left for plan 4

- **Loading budget:** the entry JS is not measured. Plan 4 splits the site by page and checks size then.
- **Full layout sweep:** not rerun after plan 3; the checker now includes /lab, the two new case studies, the palette and the Lab demos, so plan 4's run covers them.
- **JSON-LD on Work, Writing and Contact:** those pages still have none (the Lab and Home, About, posts and case studies do).
- **No-JS readers** see the "Ask about this project" button, which does nothing without JavaScript.
