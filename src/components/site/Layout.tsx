import { useEffect, useRef } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { Ambient } from "./Ambient";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** "#100%" is not valid percent-encoding; fall back to the raw text instead of crashing the page. */
const decodeHash = (hash: string) => {
  try {
    return decodeURIComponent(hash);
  } catch {
    return hash;
  }
};

/**
 * A link to a new page opens it at the top (at once, not gliding), or at the #section it names.
 * The first load and Back/Forward are left to the browser, so hydration never moves a reader
 * who has already scrolled the prerendered page.
 */
function useScrollOnNavigate() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const lastKey = useRef(key);
  useEffect(() => {
    if (key === lastKey.current) return;
    lastKey.current = key;
    if (navigationType === "POP") return;
    if (hash) {
      document.getElementById(decodeHash(hash.slice(1)))?.scrollIntoView();
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash, key, navigationType]);
}

/** Pages opened from a link fade in; the first page does not, so prerendered text shows at once. */
function usePageEnter() {
  const { pathname, key } = useLocation();
  const firstKey = useRef(key);
  return { pathname, className: key === firstKey.current ? undefined : "page-enter" };
}

export function Layout() {
  useScrollOnNavigate();
  const page = usePageEnter();
  return (
    <div className="site">
      <Ambient />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="site-main">
        <div key={page.pathname} className={page.className}>
          <Outlet />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
