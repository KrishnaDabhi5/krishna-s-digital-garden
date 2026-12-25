import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page page--narrow">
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
