import type { ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { isPrerenderedPath } from "@/prerender/routes";

/**
 * A menu link that marks itself current, except on a page with no HTML of its own (the 404): that HTML was built for a
 * placeholder path, so marking "Work" on /work/old-thing would break hydration, and the page isn't Work anyway.
 */
export function SiteNavLink({ to, end, onClick, children }: { to: string; end?: boolean; onClick?: () => void; children: ReactNode }) {
  const { pathname } = useLocation();
  if (!isPrerenderedPath(pathname)) {
    return (
      <Link to={to} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <NavLink to={to} end={end} onClick={onClick}>
      {children}
    </NavLink>
  );
}
