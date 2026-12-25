import { Link } from "react-router-dom";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { formatRange } from "@/lib/dates";
import { Seo } from "@/seo/Seo";
import { profilePageJsonLd } from "@/seo/jsonld";
import { StreamTitle } from "@/components/site/StreamTitle";
import { DetectionPortrait } from "@/components/home/DetectionPortrait";
import { HERO } from "@/content/hero";

export default function About() {
  return (
    <div className="page page--narrow about-page">
      <Seo title="About" description={"Experience, skills and certifications of Krishna Dabhi: freelance AI engineer since June 2025, Artificial Intelligence Engineer at Sparkbeta Tech, B.Tech in AI & Data Science (CGPA 9.03)."} path="/about" type="profile" jsonLd={profilePageJsonLd()} />
      <header className="page-head about-intro">
        <div>
          <StreamTitle text="About" />
          {profile.bio.map((paragraph) => (
            <p key={paragraph} className="lede">
              {paragraph}
            </p>
          ))}
        </div>
        <DetectionPortrait temperature={0.45} notes={HERO.notes} variant="about" />
      </header>

      <section id="experience" className="page-section" aria-labelledby="experience-title">
        <h2 id="experience-title" className="section-title">
          Experience
        </h2>
        <ol className="timeline">
          {profile.experience.map((job) => (
            <li key={`${job.role}-${job.start}`} className="timeline__item">
              <p className="mono-label">{formatRange(job.start, job.end)}</p>
              <h3 className="timeline__title">
                {job.role}
                {job.org !== "Freelance" && <span>, {job.org}</span>}
              </h3>
              <p className="work-item__meta">{job.place}</p>
              <ul className="timeline__points">
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </li>
          ))}
          {profile.education.map((edu) => (
            <li key={edu.degree} className="timeline__item">
              <p className="mono-label">
                {edu.start} – {edu.end}
              </p>
              <h3 className="timeline__title">{edu.degree}</h3>
              <p className="work-item__meta">
                {edu.school} · {edu.grade}
              </p>
            </li>
          ))}
        </ol>
        <p className="doors">
          <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-link">
            View my résumé ↗
          </a>
        </p>
      </section>

      <section className="page-section" aria-labelledby="skills-title">
        <h2 id="skills-title" className="section-title">
          Skills
        </h2>
        {profile.skills.map((group) => (
          <div key={group.group} className="skill-group">
            <h3 className="mono-label">{group.group}</h3>
            <ul className="chips">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="page-section" aria-labelledby="certs-title">
        <h2 id="certs-title" className="section-title">
          Certifications
        </h2>
        <ul className="plain-list">
          {profile.certifications.map((cert) => (
            <li key={cert}>{cert}</li>
          ))}
        </ul>
      </section>

      <section className="page-section" aria-labelledby="languages-title">
        <h2 id="languages-title" className="section-title">
          Languages
        </h2>
        <ul className="plain-list">
          {profile.languages.map((language) => (
            <li key={language.name}>
              {language.name} <span className="text-secondary">({language.level})</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="page-section hiring-box" aria-labelledby="hiring-title">
        <h2 id="hiring-title" className="section-title">
          Hiring?
        </h2>
        <p>I'm looking for remote AI engineer roles: LLM apps, RAG, agents and automation.</p>
        <ul className="chips hiring-box__open">
          {profile.availability.open.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="hiring-box__actions">
          <Link to="/contact?intent=role" className="door door--primary">
            <span>
              Talk about a role <b className="door__arr" aria-hidden="true">→</b>
            </span>
          </Link>
          <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-link">
            Résumé (PDF) ↗
          </a>
        </p>
      </section>
    </div>
  );
}
