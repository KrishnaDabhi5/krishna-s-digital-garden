import { Link } from "react-router-dom";
import { HERO } from "@/content/hero";

/** The two ways in: hiring (experience and résumé) or a project (contact). */
export function Doors({ className = "hero__doors" }: { className?: string }) {
  return (
    <div className={className}>
      {HERO.doors.map((door) => (
        <Link key={door.href} to={door.href} className={door.primary ? "door door--primary" : "door"}>
          <small>{door.kicker}</small>
          <span>
            {door.label} <b className="door__arr" aria-hidden="true">→</b>
          </span>
        </Link>
      ))}
    </div>
  );
}
