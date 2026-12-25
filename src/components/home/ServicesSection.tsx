import { Link } from "react-router-dom";
import { Reveal } from "@/components/case/Reveal";
import { SERVICES } from "@/content/offer";
import { SectionHead } from "./SectionHead";

export function ServicesSection() {
  return (
    <Reveal className="lead-section" aria-labelledby="services-title">
      <SectionHead n="02" kicker="What I build for you" id="services-title">
        Four ways AI gives you <em>time</em> back.
      </SectionHead>
      <div className="svc-grid">
        {SERVICES.map((s) => (
          <article key={s.id} className="svc" id={s.id}>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
            <Link to={s.href} className="svc__proof">
              <span aria-hidden="true">→</span> {s.proof}
            </Link>
          </article>
        ))}
      </div>
    </Reveal>
  );
}
