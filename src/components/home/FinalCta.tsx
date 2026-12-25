import { Link } from "react-router-dom";
import { AuditButton } from "./AuditButton";

export function FinalCta() {
  return (
    <section className="final-cta" aria-labelledby="final-title">
      <p className="final-cta__code" aria-hidden="true">
        while (you.sleep) {"{"} leads.reply(); reports.build(); {"}"}
      </p>
      <p className="mono-label">Your next step</p>
      <h2 id="final-title" className="final-cta__title">
        Find out in 30 minutes what AI could take <em>off your plate.</em>
      </h2>
      <AuditButton />
      <p className="fine">
        No pitch deck. You keep the written plan either way. Prefer email? <Link to="/contact">Write to me</Link>.
      </p>
    </section>
  );
}
