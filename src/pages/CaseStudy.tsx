import { Link, useParams } from "react-router-dom";
import { AskLink } from "@/components/ask/AskLink";
import { suggestionsFor } from "@/components/ask/suggestions";
import { ArchitectureDiagram } from "@/components/case/ArchitectureDiagram";
import { MetricCount } from "@/components/case/MetricCount";
import { Reveal } from "@/components/case/Reveal";
import { StreamTitle } from "@/components/site/StreamTitle";
import { AREA_LABELS, getProject, projectMeta, projects } from "@/content/projects";
import type { Project } from "@/content/schema";
import { Seo } from "@/seo/Seo";
import { projectJsonLd } from "@/seo/jsonld";
import NotFound from "./NotFound";

const LINK_LABELS = { live: "Visit the site", demo: "Try the demo", video: "Watch the demo video", repo: "Code on GitHub" } as const;

/** The next full case study by order, wrapping from the last to the first. */
export function nextCaseStudy(slug: string): Project | null {
  const full = projects.filter((p) => p.status === "full").sort((a, b) => a.order - b.order);
  const i = full.findIndex((p) => p.slug === slug);
  if (full.length < 2 || i === -1) return null;
  return full[(i + 1) % full.length];
}

export default function CaseStudy() {
  const { slug = "" } = useParams();
  const project = getProject(slug);
  if (!project || project.status !== "full" || !project.body) return <NotFound />;

  const meta = projectMeta(project);
  const links = (Object.keys(LINK_LABELS) as (keyof typeof LINK_LABELS)[]).filter((key) => project.links[key]);
  const next = nextCaseStudy(project.slug);

  return (
    <article className="page page--narrow case-study">
      <Seo title={project.title} description={project.summary} path={`/work/${project.slug}`} jsonLd={projectJsonLd(project)} />
      <header className="page-head">
        <p className="mono-label">
          <Link to="/work">Work</Link> / {project.areas.map((area) => AREA_LABELS[area]).join(" · ")}
        </p>
        <StreamTitle text={project.title} />
        {meta && <p className="work-item__meta">{meta}</p>}
        <p className="lede">{project.summary}</p>
        {project.tags.length > 0 && (
          <ul className="chips" aria-label="Tags">
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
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
      </header>

      <Reveal className="page-section case-step" aria-labelledby="cs-problem">
        <p className="mono-label case-step__n">01</p>
        <h2 id="cs-problem" className="section-title">
          The problem
        </h2>
        <p>{project.body.problem}</p>
      </Reveal>
      <Reveal className="page-section case-step" aria-labelledby="cs-built">
        <p className="mono-label case-step__n">02</p>
        <h2 id="cs-built" className="section-title">
          What I built
        </h2>
        <p>{project.body.built}</p>
        {project.diagram && <ArchitectureDiagram diagram={project.diagram} />}
      </Reveal>
      <Reveal className="page-section case-step" aria-labelledby="cs-result">
        <p className="mono-label case-step__n">03</p>
        <h2 id="cs-result" className="section-title">
          Result
        </h2>
        <p>{project.body.result}</p>
        {project.metrics.length > 0 && (
          <dl className="metrics">
            {project.metrics.map((metric) => (
              <div key={metric.label} className="metrics__item">
                <dt>{metric.label}</dt>
                <dd>
                  <span className="metrics__value">
                    <MetricCount value={metric.value} />
                  </span>
                  <span className="mono-label">Source: {metric.source}</span>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </Reveal>
      {project.stack.length > 0 && (
        <Reveal className="page-section case-step" aria-labelledby="cs-stack">
          <p className="mono-label case-step__n">04</p>
          <h2 id="cs-stack" className="section-title">
            Stack
          </h2>
          <ul className="chips">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Reveal>
      )}
      <section className="page-section case-ask" aria-labelledby="cs-ask">
        <h2 id="cs-ask" className="section-title">
          Questions?
        </h2>
        <p className="lede">Ask my notes about this project. Answers quote this site and link to where they come from.</p>
        <AskLink suggestions={suggestionsFor(project)}>Ask about this project</AskLink>
      </section>
      {next && (
        <nav aria-label="Next case study" className="case-next">
          <Link to={`/work/${next.slug}`} className="door door--primary">
            <span>
              <span className="mono-label">Next project</span> {next.title}
            </span>
            <span className="door__arr" aria-hidden="true">
              →
            </span>
          </Link>
        </nav>
      )}
    </article>
  );
}
