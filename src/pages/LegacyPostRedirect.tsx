import { useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import { legacyPostTarget } from "@/content/posts";
import { Seo } from "@/seo/Seo";
import NotFound from "./NotFound";

/** Old /posts/:id links: local posts move to /writing/:slug, Medium posts go to Medium. */
export default function LegacyPostRedirect() {
  const { id = "" } = useParams();
  const target = legacyPostTarget(id);
  const externalUrl = target?.kind === "external" ? target.url : null;

  useEffect(() => {
    if (externalUrl) window.location.replace(externalUrl);
  }, [externalUrl]);

  if (!target) return <NotFound />;
  if (target.kind === "local") return <Navigate to={`/writing/${target.slug}`} replace />;
  return (
    <div className="page page--narrow">
      <Seo title="Opening on Medium" description="This post lives on Medium." path={`/posts/${encodeURIComponent(id)}`} noindex />
      <h1 className="page-title">Opening the post on Medium…</h1>
      <p>
        <a href={target.url} className="text-link">
          Continue to Medium ↗
        </a>
      </p>
    </div>
  );
}
