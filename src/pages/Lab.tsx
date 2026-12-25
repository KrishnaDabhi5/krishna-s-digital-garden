import { Seo } from "@/seo/Seo";
import { StreamTitle } from "@/components/site/StreamTitle";

export default function Lab() {
  return (
    <div className="page page--narrow">
      <Seo title="Lab" description={"Small AI demos by Krishna Dabhi that run in your browser."} path="/lab" />
      <StreamTitle text="Lab" />
      <p className="lede">Small things that run in your browser. The first demos are on their way.</p>
    </div>
  );
}
