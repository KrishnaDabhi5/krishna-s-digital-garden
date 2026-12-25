import type { ReactNode } from "react";

type Props = { n: string; kicker: string; id: string; children: ReactNode; sub?: ReactNode };

/** "01 · The cost of doing it by hand" over a big headline with one italic word. */
export function SectionHead({ n, kicker, id, children, sub }: Props) {
  return (
    <div className="lead-head">
      <p className="lead-head__kicker">
        <span className="lead-head__n">{n}</span>
        <span className="mono-label">{kicker}</span>
      </p>
      <h2 id={id} className="lead-head__title">
        {children}
      </h2>
      {sub && <p className="lead-head__sub">{sub}</p>}
    </div>
  );
}
