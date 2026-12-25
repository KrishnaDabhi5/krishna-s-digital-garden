import type { CSSProperties, MouseEvent } from "react";
import { Link } from "react-router-dom";
import generated from "@/content/generated/project-map.json";
import { mapPoint, type ProjectMapData } from "@/content/projectMap";
import { AREA_LABELS } from "@/content/projects";
import type { Area, Project } from "@/content/schema";
import { filterProjects, projectOutcome, type WorkFilters } from "@/content/workFilters";

const map = generated as ProjectMapData;

const CAPTIONS: Record<ProjectMapData["method"], string> = {
  similarity:
    "Each dot is a project. Similar projects sit closer together: positions come from the text of each summary (TF-IDF, projected to 2-D).",
  topic: "Each dot is a project, grouped by topic.",
};

/** onShowInList: a dimmed brief dot's row is filtered out of the list, so the page clears the filters and shows it. */
type Props = { projects: Project[]; filters: WorkFilters; onShowInList?: (slug: string) => void };

/**
 * Every project as a dot on a plane. Tab reaches each dot in reading order (top to bottom, then left to right);
 * focus or hover shows its card. Dots the filters exclude dim but stay reachable. The list below is the full alternative.
 */
export function ProjectMap({ projects, filters, onShowInList }: Props) {
  const kept = new Set(filterProjects(projects, filters).map((p) => p.slug));
  const dots = projects
    .map((p) => ({ p, at: mapPoint(p, map) }))
    .sort((a, b) => a.at.y - b.at.y || a.at.x - b.at.x);
  return (
    <figure className="project-map">
      <ul className="project-map__plane">
        {dots.map(({ p, at }) => {
          const area = p.areas[0];
          const cardId = `map-card-${p.slug}`;
          const place = { left: `${at.x * 100}%`, top: `${at.y * 100}%`, "--dot": `var(--area-${area})` } as CSSProperties;
          const dotProps = {
            className: "map-dot",
            style: place,
            "aria-label": `${p.title} — ${AREA_LABELS[area]}`,
            "aria-describedby": cardId,
            "data-dim": kept.has(p.slug) ? undefined : "",
          };
          const showHidden =
            !kept.has(p.slug) && onShowInList
              ? (e: MouseEvent) => {
                  e.preventDefault();
                  onShowInList(p.slug);
                }
              : undefined;
          return (
            <li key={p.slug}>
              {p.status === "full" ? (
                <Link to={`/work/${p.slug}`} {...dotProps} />
              ) : (
                <a href={`#${p.slug}`} onClick={showHidden} {...dotProps} />
              )}
              <div id={cardId} className={`map-card${at.x > 0.62 ? " map-card--left" : ""}`} style={place}>
                <span className="mono-label">{AREA_LABELS[area]}</span>
                <strong className="map-card__title">{p.title}</strong>
                {p.context && <span className="map-card__context">{p.context}</span>}
                <span className="map-card__outcome">{projectOutcome(p)}</span>
                <span className="map-card__cta">{p.status === "full" ? "Open case study →" : "See in the list ↓"}</span>
              </div>
            </li>
          );
        })}
      </ul>
      <figcaption className="project-map__caption">
        <p>{CAPTIONS[map.method]}</p>
        <ul className="project-map__legend" aria-label="Areas">
          {(Object.keys(AREA_LABELS) as Area[]).map((area) => (
            <li key={area} style={{ "--dot": `var(--area-${area})` } as CSSProperties}>
              {AREA_LABELS[area]}
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
