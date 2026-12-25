import { Link } from "react-router-dom";
import { AREA_LABELS, getProjectGroups, projectMeta } from "@/content/projects";
import { Seo } from "@/seo/Seo";
import { StreamTitle } from "@/components/site/StreamTitle";

export default function Work() {
  return (
    <div className="page">
      <Seo title="Work" description={"Client work, Sparkbeta Tech projects and personal projects by Krishna Dabhi: RAG chatbots, automation, AI search visibility, computer vision and data."} path="/work" />
      <header className="page-head">
        <StreamTitle text="Work" />
        <p className="lede">Client work, projects from my time at Sparkbeta Tech, and college and personal builds.</p>
      </header>
      {getProjectGroups().map((group) => (
        <section key={group.kind} className="page-section" aria-labelledby={`group-${group.kind}`}>
          <h2 id={`group-${group.kind}`} className="section-title">
            {group.label}
          </h2>
          <ul className="work-list">
            {group.projects.map((project) => {
              const meta = projectMeta(project);
              return (
                <li key={project.slug} className="work-item">
                  <h3 className="work-item__title">
                    {project.status === "full" ? <Link to={`/work/${project.slug}`}>{project.title}</Link> : project.title}
                  </h3>
                  {meta && <p className="work-item__meta">{meta}</p>}
                  <p>{project.summary}</p>
                  <p className="mono-label">{project.areas.map((area) => AREA_LABELS[area]).join(" · ")}</p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
