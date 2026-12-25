import { Link } from "react-router-dom";
import { Reveal } from "@/components/case/Reveal";
import { AREA_LABELS, getFeaturedProjects, projectMeta } from "@/content/projects";
import { projectOutcome } from "@/content/workFilters";

/** Up to four featured projects; full ones open their case study, brief ones their place in the Work list. */
export function SelectedWork() {
  return (
    <Reveal className="home-section" aria-labelledby="home-work">
      <div className="home-section__head">
        <h2 id="home-work" className="section-title">
          Selected work
        </h2>
        <Link to="/work" className="text-link">
          See all work →
        </Link>
      </div>
      <div className="work-cards">
        {getFeaturedProjects()
          .slice(0, 4)
          .map((p) => (
            <article key={p.slug} className="work-card">
              <Link to={p.status === "full" ? `/work/${p.slug}` : `/work#${p.slug}`} className="work-card__link">
                <span className="mono-label">{AREA_LABELS[p.areas[0]]}</span>
                <h3 className="work-card__title">{p.title}</h3>
                <p className="work-card__meta">{projectMeta(p)}</p>
                <p className="work-card__outcome">{projectOutcome(p)}</p>
                <span className="work-card__cta">
                  {p.status === "full" ? "Read the case study" : "See it in my work"} <b className="door__arr" aria-hidden="true">→</b>
                </span>
              </Link>
            </article>
          ))}
      </div>
    </Reveal>
  );
}
