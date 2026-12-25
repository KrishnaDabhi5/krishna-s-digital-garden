import { Link } from "react-router-dom";
import { Seo } from "@/seo/Seo";

export default function NotFound() {
  return (
    <div className="page page--narrow">
      <Seo title="Hallucination detected" description="This page doesn't exist." path="/404" noindex />
      <p className="mono-label">404 · confidence 0.03</p>
      <h1 className="page-title">Hallucination detected.</h1>
      <p className="lede">This page doesn't exist; the model made it up.</p>
      <p>
        <Link to="/" className="text-link">
          Back to the real site →
        </Link>
      </p>
    </div>
  );
}
