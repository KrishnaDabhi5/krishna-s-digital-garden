import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p className="site-footer__signoff">Baibai ✌️</p>
        <ul className="site-footer__links">
          <li>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </li>
          {site.socials.map((social) => (
            <li key={social.label}>
              <a href={social.href} target="_blank" rel="me noopener noreferrer">
                {social.label}
              </a>
            </li>
          ))}
          <li>
            <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer">
              Résumé
            </a>
          </li>
        </ul>
        <p className="site-footer__copy">© {__BUILD_YEAR__} Krishna Dabhi</p>
      </div>
    </footer>
  );
}
