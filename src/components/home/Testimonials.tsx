import { Reveal } from "@/components/case/Reveal";
import { TESTIMONIALS } from "@/content/offer";

/** Real client quotes. Renders nothing until there is at least one. */
export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <Reveal className="lead-section" aria-labelledby="quotes-title">
      <h2 id="quotes-title" className="lead-head__title">
        What clients <em>say</em>.
      </h2>
      <div className="quotes">
        {TESTIMONIALS.map((t) => (
          <figure key={t.name} className="quote">
            <blockquote>“{t.quote}”</blockquote>
            <figcaption>
              <b>{t.name}</b> · {t.role}, {t.company}
            </figcaption>
          </figure>
        ))}
      </div>
    </Reveal>
  );
}
