import { Seo } from "@/seo/Seo";

export default function Lab() {
  return (
    <div className="page page--narrow">
      <Seo title="Lab" description={"Small AI demos by Krishna Dabhi that run in your browser."} path="/lab" />
      <h1 className="page-title">Lab</h1>
      <p className="lede">Small things that run in your browser. The first demos are on their way.</p>
    </div>
  );
}
