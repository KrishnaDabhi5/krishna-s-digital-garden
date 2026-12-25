import { OUTCOMES } from "@/content/offer";

/** The outcomes scroll by on a black band. The second copy is only there to make the loop seamless. */
export function OutcomeStrip() {
  const row = (hidden?: boolean) => (
    <ul className="outcomes__row" aria-hidden={hidden || undefined}>
      {OUTCOMES.map((o) => (
        <li key={o}>
          {o}
          <span className="outcomes__star" aria-hidden="true">✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="outcomes" role="region" aria-label="What clients get">
      <div className="outcomes__track">
        {row()}
        {row(true)}
      </div>
    </div>
  );
}
