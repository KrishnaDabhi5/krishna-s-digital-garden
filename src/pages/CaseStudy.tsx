import { Link, useParams } from "react-router-dom";
import { AREA_LABELS, getProject, projectMeta } from "@/content/projects";
import { Seo } from "@/seo/Seo";
import { projectJsonLd } from "@/seo/jsonld";
import NotFound from "./NotFound";
import { StreamTitle } from "@/components/site/StreamTitle";

const LINK_LABELS = { live: "Visit the site", demo: "Try the demo", repo: "Code on GitHub" } as const;

export default function CaseStudy() {
  const { slug = "" } = useParams();
  const project = getProject(slug);
  if (!project || project.status !== "full" || !project.body) return <NotFound />;

  const meta = projectMeta(project);
  const links = (Object.keys(LINK_LABELS) as (keyof typeof LINK_LABELS)[]).filter((key) => project.links[key]);

  return (
    <article className="page page--narrow">
      <Seo title={project.title} description={project.summary} path={`/work/${project.slug}`} jsonLd={projectJsonLd(project)} />
      <header className="page-head">
        <p className="mono-label">
          <Link to="/work">Work</Link> / {project.areas.map((area) => AREA_LABELS[area]).join(" · ")}
        </p>
        <StreamTitle text={project.title} />
        {meta && <p className="work-item__meta">{meta}</p>}
        <p className="lede">{project.summary}</p>
      </header>

      <section className="page-section">
        <h2 className="section-title">The problem</h2>
        <p>{project.body.problem}</p>
      </section>
      <section className="page-section">
        <h2 className="section-title">What I built</h2>
        <p>{project.body.built}</p>
      </section>
      <section className="page-section">
        <h2 className="section-title">Result</h2>
        <p>{project.body.result}</p>
        {project.metrics.length > 0 && (
          <dl className="metrics">
            {project.metrics.map((metric) => (
              <div key={metric.label} className="metrics__item">
                <dt>{metric.label}</dt>
                <dd>
                  <span className="metrics__value">{metric.value}</span>
                  <span className="mono-label">Source: {metric.source}</span>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>
      {project.stack.length > 0 && (
        <section className="page-section">
          <h2 className="section-title">Stack</h2>
          <ul className="chips">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}
      {links.length > 0 && (
        <p className="doors">
          {links.map((key) => (
            <a key={key} href={project.links[key]} target="_blank" rel="noopener noreferrer" className="text-link">
              {LINK_LABELS[key]} ↗
            </a>
          ))}
        </p>
      )}
    </article>
  );
}
