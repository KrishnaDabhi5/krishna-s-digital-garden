import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ContactForm } from "@/components/contact/ContactForm";
import { CopyEmail } from "@/components/contact/CopyEmail";
import { IntentCards } from "@/components/contact/IntentCards";
import { StreamTitle } from "@/components/site/StreamTitle";
import { intentFromSearch, type Intent } from "@/content/contact";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { Seo } from "@/seo/Seo";

export default function Contact() {
  const { search } = useLocation();
  // The prerendered page has no query string: start neutral, then take ?intent= after mount.
  const [intent, setIntent] = useState<Intent>("other");
  useEffect(() => {
    const fromUrl = intentFromSearch(search);
    if (fromUrl) setIntent(fromUrl);
  }, [search]);

  return (
    <div className="page page--narrow">
      <Seo title="Contact" description={"Hire Krishna Dabhi for a remote AI engineering role, a contract or a freelance project."} path="/contact" />
      <header className="page-head">
        <StreamTitle text="Contact" />
        <p className="lede">{profile.availability.summary}</p>
        <CopyEmail />
      </header>
      <IntentCards value={intent} onChange={setIntent} />
      <ContactForm intent={intent} />
      <ul className="plain-list contact-socials">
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
