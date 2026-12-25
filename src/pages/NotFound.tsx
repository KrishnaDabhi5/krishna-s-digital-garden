import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Seo } from "@/seo/Seo";
import { AskLink } from "@/components/ask/AskLink";
import { StreamTitle } from "@/components/site/StreamTitle";
import { closestPages, pathPieces, type KnownPage } from "@/lib/closest";

const safeDecode = (path: string) => {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
};

export default function NotFound() {
  const { pathname } = useLocation();
  // 404.html is prerendered once for every unknown path, so anything about the real path waits for mount.
  const [seen, setSeen] = useState<{ pieces: string[]; suggestions: KnownPage[] } | null>(null);
  useEffect(() => {
    const path = safeDecode(pathname);
    setSeen({ pieces: pathPieces(path), suggestions: closestPages(path) });
  }, [pathname]);

  return (
    <div className="page page--narrow not-found">
      <Seo title="Hallucination detected" description="This page doesn't exist." path="/404" noindex />
      <p className="mono-label">404 · confidence 0.03</p>
      <StreamTitle text="Hallucination detected." />
      <p className="lede">This page doesn't exist; the model made it up.</p>
      {seen && seen.pieces.length > 0 && (
        <ul className="struck-tokens" aria-label="The path you asked for">
          {seen.pieces.map((piece, i) => (
            <li key={i} className="struck-token" style={{ "--i": i } as React.CSSProperties}>
              {piece}
            </li>
          ))}
        </ul>
      )}
      {seen && seen.suggestions.length > 0 && (
        <nav aria-label="Did you mean" className="did-you-mean">
          <p className="mono-label">Did you mean</p>
          <ul className="plain-list">
            {seen.suggestions.map((page) => (
              <li key={page.path}>
                <Link to={page.path} className="text-link">
                  {page.title}
                </Link>{" "}
                <span className="mono-label">{page.path}</span>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <p className="not-found__ways">
        <Link to="/" className="text-link">
          Back to the real site →
        </Link>
        <AskLink className="text-link not-found__ask">Or ask me where it went</AskLink>
      </p>
    </div>
  );
}
