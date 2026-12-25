import { Fragment } from "react";
import { Link } from "react-router-dom";
import type { Answer } from "@/ask/engine";

/** Sentences written out word by word (CSS delays, so the full text is in the page from the start). */
export function TypedAnswer({ answer, onFollow }: { answer: Answer; onFollow(): void }) {
  let word = 0;
  const delay = () => ({ "--i": word++ }) as React.CSSProperties;
  return (
    <p className="ask-answer__text">
      {answer.sentences.map((s, i) => (
        <Fragment key={i}>
          {s.text.split(/\s+/).map((w, j) => (
            <Fragment key={j}>
              <span className="ask-word" style={delay()}>
                {w}
              </span>{" "}
            </Fragment>
          ))}
          <Link className="ask-cite ask-word" style={delay()} to={answer.citations.find((c) => c.n === s.cite)!.href} onClick={onFollow} title={answer.citations.find((c) => c.n === s.cite)!.source}>
            [{s.cite}]
          </Link>{" "}
        </Fragment>
      ))}
    </p>
  );
}

export function NotInNotes({ text, onFollow }: { text: string; onFollow(): void }) {
  return (
    <div className="ask-miss">
      <p>{text}</p>
      <Link to="/contact" className="ask-miss__link" onClick={onFollow}>
        Ask me directly →
      </Link>
    </div>
  );
}

