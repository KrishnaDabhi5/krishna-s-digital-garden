# Lead-generation redesign: design

Approved by Krishna on 2026-12-25 ("go with periwinkle grid and start implementing"). This replaces the coffee and cream look and the old plan 4.

## Why

Krishna's brother reviewed the site and said it reads like a coffee shop or a fashion designer. Krishna wants the site to work as a lead machine. A small-business owner should land on it, see their own problem, understand how Krishna fixes it, trust him, and book a call. The site should look premium, specific and precise, and invite scrolling. Krishna is also starting AI consulting.

Inspiration:
- **digiheld.com:** one buyer, one painful question, one free first step offered again and again, proof in numbers, a calculator, big type with one idea per screen.
- **rutvikdabhi.netlify.app:** confident type, a sharp accent, motion that acts out the core idea.
- **nassturium.tilda.ws:** the colours, which Krishna picked.

## Decisions (Krishna's)

- **Main buyer:** owners of small and mid-size businesses with no tech team, such as agencies, e-commerce, real estate and clinics. Job offers come in through About and Contact, not the homepage.
- **First step:** a free 30-minute AI audit call, plus a one-page written plan within 48 hours that the owner keeps. Every primary button opens https://calendly.com/krishnadabhi59/30min.
- **Ways to work with me:**
  1. Free AI audit.
  2. AI strategy sprint (consulting). One to two weeks; a roadmap and a team session; fixed price.
  3. Build. Fixed scope; handover plus a recording.
  4. AI partner. Monthly.

  No prices on the site.
- **Testimonials:** none yet. The proof is numbers, plus a testimonial slot that stays hidden until real quotes exist. Quotes are never invented.
- **Look:** "C · Periwinkle grid":
  - colours: paper-grey background (#efefec) with fine column lines and a light paper grain, black ink (#101114), periwinkle accent (#6d71ee, with a deeper #5558e3 for small text and buttons), coral (#ff8562) only for small marks;
  - type: Inter Tight for everything, with one italic Instrument Serif word per headline in periwinkle; IBM Plex Mono for labels;
  - photo: black and white;
  - dark blocks: solid black for the outcomes strip, the free-audit step and the final call to action.
- **Process:** light. Simple code, unit tests only for real logic, no layout sweeps or extra reviewers (Krishna, 2026-12-25).

## Pages

- **Home** (the funnel):
  - hero: qualifier, "Your team does work a *machine* should do.", the audit button, "See what I've built", the fine print, a portrait chip, and the animated to-do list, labelled as an illustration;
  - outcomes strip;
  - 01, the cost of doing it by hand: four sourced numbers and the yearly-cost calculator;
  - 02, four services, each phrased as an outcome with a proof line;
  - 03, ways to work, with four steps;
  - selected work;
  - questions owners worry about;
  - final call to action.
- **Services** (`/services`, new): the services, the four steps (consulting at `#consulting`), the questions and the final call to action. It has ProfessionalService structured data.
- **Navigation:** Services, Work, Lab, Writing, About, plus a "Free AI audit" button in the header. Contact moves to the footer and to the "Prefer email?" link under the call to action.
- **Other pages** (Work, case studies, Lab, Writing, About, Contact, 404) keep their structure and take on the new look through the shared tokens.

## Rules

- Every number names its source (the résumé). The to-do list and the calculator are illustrations or the visitor's own numbers, and are labelled so.
- Krishna's email appears only through `site.email`. His phone number appears nowhere.
- Pages must still work without JavaScript. The prerendered HTML shows the final state.
- Motion respects `prefers-reduced-motion`.

## Approaches considered

1. **Re-theme through the shared tokens and rebuild Home and Services (chosen).** Smallest change; every other page follows automatically.
2. A fresh site from scratch. It would throw away the working Ask, Lab, Work and prerendering.
3. Only a new Home page. The rest of the site would still look like coffee.

## Left to the builder

The exact spacing, the dark-mode values (graphite with periwinkle), the FAQ wording (Krishna reads it before launch), and the removal of the old hero parts (token headline, temperature slider).
