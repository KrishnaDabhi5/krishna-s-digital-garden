import { useState } from "react";
import { checkPage, type Check } from "@/lab/pageCheck";

const NOTE = "Paste the HTML. Browsers can't fetch other sites' pages, so URLs won't work.";

/** Paste a page's HTML and see what search engines and AI answer engines can read from it. */
export function PageCheck() {
  const [html, setHtml] = useState("");
  const [checks, setChecks] = useState<Check[] | null>(null);
  const run = (source: string) => setChecks(checkPage(source));
  const count = (s: Check["status"]) => checks?.filter((c) => c.status === s).length ?? 0;

  return (
    <div className="page-check">
      <label htmlFor="pc-html" className="mono-label">
        Page HTML
      </label>
      <textarea
        id="pc-html"
        className="lab-input page-check__input"
        rows={6}
        spellCheck={false}
        value={html}
        onChange={(e) => setHtml(e.target.value)}
        placeholder="<!doctype html><html lang=&quot;en&quot;>…"
      />
      <p className="lab-note">{NOTE}</p>
      <div className="page-check__actions">
        <button type="button" className="ask-form__submit" onClick={() => run(html)}>
          Check
        </button>
        <button
          type="button"
          className="ask-cta page-check__self"
          onClick={() => {
            const own = document.documentElement.outerHTML;
            setHtml(own);
            run(own);
          }}
        >
          Use this page's HTML
        </button>
      </div>
      {checks && (
        <>
          <p className="lab-stats" aria-live="polite">
            {count("pass")} passed · {count("warn")} to improve · {count("fail")} to fix
          </p>
          <ul className="page-check__list" aria-label="Checks">
            {checks.map((c) => (
              <li key={c.id} className={`pc pc--${c.status}`}>
                <span className={`pc__chip pc__chip--${c.status}`}>{c.status}</span>
                <span className="pc__body">
                  <span className="pc__label">{c.label}</span>
                  <span className="pc__detail">{c.detail}</span>
                  {c.fix && <span className="pc__fix">{c.fix}</span>}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
