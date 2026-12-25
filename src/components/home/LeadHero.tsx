import { Link } from "react-router-dom";
import { AuditButton } from "./AuditButton";
import { ChoreQueue } from "./ChoreQueue";

export function LeadHero() {
  return (
    <section className="lead-hero" aria-labelledby="hero-title">
      <div className="lead-hero__copy">
        <p className="mono-label lead-hero__qual">For business owners whose team loses hours to manual work</p>
        <h1 id="hero-title" className="lead-hero__title">
          Your team does work a <em>machine</em> should&nbsp;do.
        </h1>
        <p className="lead-hero__lede">
          I'm Krishna, an AI engineer and consultant. I find the repetitive work in your business and build the{" "}
          <b>automations and AI assistants</b> that take it off your plate, so you get <b>hours back every week</b>.
        </p>
        <div className="lead-hero__ctas">
          <AuditButton />
          <Link to="/work" className="btn-ghost">
            See what I've built
          </Link>
        </div>
        <p className="fine">30-minute call · a written plan within 48 hours · yours to keep</p>
        <div className="me-chip">
          <img src="/images/portrait/portrait-432.webp" alt="Krishna Dabhi" width={44} height={44} loading="eager" />
          <div>
            <b>Krishna Dabhi</b>
            <small>
              <span className="me-chip__dot" aria-hidden="true" />
              AI engineer &amp; consultant · Surat, India · working with clients worldwide
            </small>
          </div>
        </div>
      </div>
      <ChoreQueue />
    </section>
  );
}
