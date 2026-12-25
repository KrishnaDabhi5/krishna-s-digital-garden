import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Ambient } from "./Ambient";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** New page: start at the top, or at the #section the link names. */
function useScrollOnNavigate() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
}

export function Layout() {
  useScrollOnNavigate();
  return (
    <div className="site">
      <Ambient />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="site-main">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
