import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { Seo } from "@/seo/Seo";

export default function Contact() {
  return (
    <div className="page page--narrow">
      <Seo title="Contact" description={"Hire Krishna Dabhi for a remote AI engineering role, a contract or a freelance project."} path="/contact" />
      <header className="page-head">
        <h1 className="page-title">Contact</h1>
        <p className="lede">{profile.availability.summary}</p>
      </header>
      <p>
        Email me at{" "}
        <a href={`mailto:${site.email}`} className="text-link">
          {site.email}
        </a>{" "}
        with a line about the role or project.
      </p>
      <ul className="plain-list">
        {site.socials.map((social) => (
          <li key={social.label}>
            <a href={social.href} target="_blank" rel="me noopener noreferrer" className="text-link">
              {social.label} ↗
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
