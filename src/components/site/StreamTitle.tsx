import { Fragment, type CSSProperties } from "react";

type Props = { text: string; className?: string };

/**
 * A page title that arrives word by word, like a model streaming its answer, and ends on a caret.
 * The whole title lands within 900 ms. Screen readers and crawlers get the plain text.
 */
export function StreamTitle({ text, className }: Props) {
  const words = text.split(/\s+/).filter(Boolean);
  const step = Math.min(70, Math.floor(900 / Math.max(1, words.length)));
  return (
    <h1 aria-label={text} className={["page-title", "stream-title", className].filter(Boolean).join(" ")} style={{ "--step": step } as CSSProperties}>
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 ? " " : null}
          <span className="stw" aria-hidden="true" style={{ "--i": i } as CSSProperties}>
            {word}
          </span>
        </Fragment>
      ))}
      <span className="stream-title__caret" aria-hidden="true" style={{ "--i": words.length } as CSSProperties} />
    </h1>
  );
}
