import { Reveal } from "@/components/case/Reveal";
import { Doors } from "./Doors";

export function ClosingDoors() {
  return (
    <Reveal className="home-section closing" aria-labelledby="home-closing">
      <h2 id="home-closing" className="closing__title">
        Hiring, or have a project?
      </h2>
      <p className="lede">I'm open to remote AI engineer roles, contracts and freelance projects.</p>
      <Doors className="hero__doors closing__doors" />
    </Reveal>
  );
}
