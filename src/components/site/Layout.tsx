import { useEffect, useRef } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { AskPalette } from "@/components/ask/AskPalette";
import { AskProvider } from "@/components/ask/AskProvider";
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
 * who has already scrolled the prerendered page. A replace (a filter press rewriting the query)
 * keeps the reader where they are.
 */
function useScrollOnNavigate() {
  const { hash, key } = useLocation();
  const navigationType = useNavigationType();
  const lastKey = useRef(key);
  useEffect(() => {
    if (key === lastKey.current) return;
    lastKey.current = key;
    if (navigationType === "POP" || navigationType === "REPLACE") return;
    if (hash) {
      document.getElementById(decodeHash(hash.slice(1)))?.scrollIntoView();
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [hash, key, navigationType]);
}

/**
 * Pages opened from a link fade in; the first page does not, so prerendered text shows at once.
 * Only a new path counts: a filter press changes the query, not the page.
 */
function usePageEnter() {
  const { pathname } = useLocation();
  const firstPath = useRef(pathname);
  const moved = useRef(false);
  if (pathname !== firstPath.current) moved.current = true;
  return { pathname, className: moved.current ? "page-enter" : undefined };
}

export function Layout() {
  useScrollOnNavigate();
  const page = usePageEnter();
  return (
    <AskProvider>
    <div className="site">
      <Ambient />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="site-main">
        <div key={page.pathname} className={page.className}>
          <Outlet />
        </div>
      </main>
      <SiteFooter />
      <AskPalette />
    </div>
    </AskProvider>
  );
}
