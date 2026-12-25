import { site } from "@/content/site";

type Props = { label?: string; size?: "sm" | "lg"; className?: string };

/** The one primary action on the site: book the free AI audit (opens Calendly in a new tab). */
export function AuditButton({ label = "Book a free AI audit", size = "lg", className }: Props) {
  return (
    <a
      href={site.auditUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={["btn-audit", size === "sm" && "btn-audit--sm", className].filter(Boolean).join(" ")}
    >
      {label} <span aria-hidden="true">→</span>
      <span className="sr-only"> (opens Calendly in a new tab)</span>
    </a>
  );
}
