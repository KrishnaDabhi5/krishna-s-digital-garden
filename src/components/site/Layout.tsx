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
 * who has already scrolled the prerendered page; so is a change to the query string alone.
 */
function useScrollOnNavigate() {
  const { pathname, hash, search, key } = useLocation();
  const navigationType = useNavigationType();
  const last = useRef({ key, place: pathname + hash, search });
  useEffect(() => {
    if (key === last.current.key) return;
    // A filter change rewrites only the query string: the reader stays where they are.
    const onlyQuery = pathname + hash === last.current.place && search !== last.current.search;
    last.current = { key, place: pathname + hash, search };
    if (navigationType === "POP" || onlyQuery) return;
    if (hash) {
      document.getElementById(decodeHash(hash.slice(1)))?.scrollIntoView();
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash, search, key, navigationType]);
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
