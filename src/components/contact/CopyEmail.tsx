import { useState } from "react";
import { site } from "@/content/site";

/** Copies the email address; always on the page, whatever happens to the form. */
export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };
  return (
    <p className="copy-email">
      <a href={`mailto:${site.email}`} className="text-link">
        {site.email}
      </a>
      <button type="button" className="copy-email__btn" onClick={copy}>
        {copied ? "Copied" : "Copy email"}
      </button>
    </p>
  );
}
