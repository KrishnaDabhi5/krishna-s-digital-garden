import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AskButton } from "@/components/ask/AskButton";
import { AuditButton } from "@/components/home/AuditButton";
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
          <span className="brand__dot" aria-hidden="true" />
          Krishna Dabhi
        </Link>
        <nav aria-label="Main" className="site-nav">
          {NAV_ITEMS.map((item) => (
            <SiteNavLink key={item.to} to={item.to}>
              {item.label}
            </SiteNavLink>
          ))}
        </nav>
        <div className="site-header__right">
          <AskButton />
          <ThemeToggle />
          <AuditButton label="Free AI audit" size="sm" className="site-header__cta" />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
