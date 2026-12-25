import { Link } from "react-router-dom";
import { AREA_LABELS, getProjectGroups, projectMeta, projects } from "@/content/projects";
import { filterProjects, projectOutcome, projectYear, type WorkFilters } from "@/content/workFilters";

/** Every project, grouped by kind, narrowed by the filters. Each item's id is its slug, so /work#slug lands on it. */
export function ProjectList({ filters }: { filters: WorkFilters }) {
  const groups = getProjectGroups()
    .map((g) => ({ ...g, projects: filterProjects(g.projects, filters) }))
    .filter((g) => g.projects.length > 0);
  const shown = groups.reduce((n, g) => n + g.projects.length, 0);
  return (
    <div className="project-groups">
      <p className="mono-label" aria-live="polite">
        Showing {shown} of {projects.length} projects
      </p>
      {groups.map((group) => (
        <section key={group.kind} className="page-section" aria-labelledby={`group-${group.kind}`}>
          <h2 id={`group-${group.kind}`} className="section-title">
            {group.label}
          </h2>
          <ul className="work-list project-list">
            {group.projects.map((project) => {
              const meta = projectMeta(project);
              const year = projectYear(project);
              return (
                <li key={project.slug} id={project.slug} className="work-item">
                  <div className="work-item__head">
                    <h3 className="work-item__title">
                      {project.status === "full" ? <Link to={`/work/${project.slug}`}>{project.title}</Link> : project.title}
                    </h3>
                    {year && <span className="mono-label">{year}</span>}
                  </div>
                  {meta && <p className="work-item__meta">{meta}</p>}
                  <p>{projectOutcome(project)}</p>
                  <p className="mono-label">{project.areas.map((area) => AREA_LABELS[area]).join(" · ")}</p>
                  {project.tags.length > 0 && (
                    <ul className="chips" aria-label="Tags">
                      {project.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
