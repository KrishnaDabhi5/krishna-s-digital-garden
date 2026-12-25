import { Link } from "react-router-dom";
import { profile } from "@/content/profile";

/** First version. Task 9 replaces this with the token headline hero. */
export default function Home() {
  return (
    <div className="page">
      <p className="mono-label">{profile.availability.eyebrow}</p>
      <h1 className="page-title">AI Engineer — LLMs, RAG &amp; workflow automation.</h1>
      <p className="lede">{profile.bio[0]}</p>
      <p className="doors">
        <Link to="/about#experience" className="text-link">
          Hiring? See experience &amp; résumé →
        </Link>
        <Link to="/contact?intent=project" className="text-link">
          Have a project? Let's scope it together →
        </Link>
      </p>
    </div>
  );
}
