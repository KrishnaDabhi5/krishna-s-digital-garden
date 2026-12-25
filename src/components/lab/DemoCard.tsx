import type { ReactNode } from "react";

export type DemoStatus = "live" | "replay" | "illustration";

const STATUS_TITLES: Record<DemoStatus, string> = {
  live: "Runs live in your browser",
  replay: "A recording of a real run",
  illustration: "A drawing of how it works, not a run",
};

/** One Lab demo: a titled section with its status chip, so nobody mistakes a replay for the real thing. */
export function DemoCard({ id, status, title, intro, children }: { id: string; status: DemoStatus; title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="demo-card" aria-labelledby={`${id}-title`}>
      <div className="demo-card__head">
        <h2 id={`${id}-title`} className="section-title">
          {title}
        </h2>
        <span className={`demo-chip demo-chip--${status}`} title={STATUS_TITLES[status]}>
          {status}
        </span>
      </div>
      <p className="demo-card__intro">{intro}</p>
      {children}
    </section>
  );
}
