import { Reveal } from "@/components/case/Reveal";
import { STEPS } from "@/content/offer";
import { SectionHead } from "./SectionHead";

export function StepsSection() {
  return (
    <Reveal className="lead-section" aria-labelledby="steps-title">
      <SectionHead n="03" kicker="Ways to work with me" id="steps-title">
        Start free. Pay only for what <em>pays</em> you back.
      </SectionHead>
      <ol className="steps">
        {STEPS.map((s) => (
          <li key={s.id} id={s.id} className={s.free ? "step step--free" : "step"}>
            <span className="mono-label">{s.label}</span>
            {s.free && <span className="step__tag">free</span>}
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}
