import type { ReactNode } from "react";

type Props = { n: string; kicker: string; id: string; children: ReactNode; sub?: ReactNode };

/** A file-path label ("/01_the_cost_of_doing_it_by_hand") over a big headline with one highlighted phrase. */
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
export function SectionHead({ n, kicker, id, children, sub }: Props) {
  return (
    <div className="lead-head">
      <p className="lead-head__path">
        /<b>{n}</b>_{slug(kicker)}
      </p>
      <h2 id={id} className="lead-head__title">
        {children}
      </h2>
      {sub && <p className="lead-head__sub">{sub}</p>}
    </div>
  );
}
