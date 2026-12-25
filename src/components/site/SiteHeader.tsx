import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AskButton } from "@/components/ask/AskButton";
import { profile } from "@/content/profile";
import { MobileMenu } from "./MobileMenu";
import { NAV_ITEMS } from "./nav";
import { SiteNavLink } from "./SiteNavLink";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="site-header" data-scrolled={scrolled ? "" : undefined}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="site-header__inner">
        <Link to="/" className="brand">
          Krishna Dabhi <small>AI Engineer</small>
        </Link>
        <nav aria-label="Main" className="site-nav">
          {NAV_ITEMS.map((item) => (
            <SiteNavLink key={item.to} to={item.to}>
              {item.label}
            </SiteNavLink>
          ))}
        </nav>
        <div className="site-header__right">
          <span className="avail" title={profile.availability.summary}>
            <span className="avail__dot" aria-hidden="true" />
            Available
            <span className="sr-only">: {profile.availability.summary}</span>
          </span>
          <AskButton />
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
