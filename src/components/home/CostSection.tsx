import { useId, useState } from "react";
import { Reveal } from "@/components/case/Reveal";
import { PAINS, yearlyCost } from "@/content/offer";
import { site } from "@/content/site";
import { SectionHead } from "./SectionHead";

export function CostSection() {
  const [hours, setHours] = useState(15);
  const [rate, setRate] = useState(25);
  const ids = useId();

  return (
    <Reveal className="lead-section" aria-labelledby="cost-title">
      <SectionHead
        n="01"
        kicker="The cost of doing it by hand"
        id="cost-title"
        sub="Copying leads into the CRM. Answering the same twenty questions. Chasing follow-ups. Rebuilding Monday's report. None of it grows your business, and all of it waits for you."
      >
        Every week, the same work <em>eats</em> your week.
      </SectionHead>
      <ul className="pains">
        {PAINS.map((p) => (
          <li key={p.value} className="pain">
            <b>{p.value}</b>
            <span>{p.label}</span>
          </li>
        ))}
      </ul>
      <p className="mono-label pains__source">
        Numbers from my{" "}
        <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer">
          résumé
        </a>
      </p>
      <div className="calc">
        <div className="calc__inputs">
          <label htmlFor={`${ids}-h`}>
            Hours your team spends on repetitive work each week: <b>{hours}</b>
          </label>
          <input id={`${ids}-h`} type="range" min={2} max={60} value={hours} onChange={(e) => setHours(Number(e.target.value))} />
          <label htmlFor={`${ids}-r`}>
            What an hour of their time costs you: <b>${rate}</b>
          </label>
          <input id={`${ids}-r`} type="range" min={5} max={120} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
          <p className="mono-label">Move the sliders to your own numbers</p>
        </div>
        <output className="calc__out" htmlFor={`${ids}-h ${ids}-r`} aria-live="polite">
          ${yearlyCost(hours, rate).toLocaleString("en-US")}
          <small>a year spent on work a machine could do</small>
        </output>
      </div>
    </Reveal>
  );
}
