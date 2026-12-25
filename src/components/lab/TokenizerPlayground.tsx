import { Fragment, useEffect, useMemo, useState, type CSSProperties } from "react";
import { charCount, clip, loadTokenizer, MAX_CHARS, pieces, type Piece, type Tokenizer } from "@/lab/tokenize";

export const DEFAULT_TEXT = "I turn coffee into agents that run your Mondays.";

/** A token as it can be seen: its leading space dropped, line breaks and tabs drawn, an all-space token marked. */
function shown(p: Piece): string {
  const body = p.startsWord && p.text.startsWith(" ") ? p.text.slice(1) : p.text;
  const drawn = body.replace(/\r?\n/g, "↵").replace(/\t/g, "⇥");
  return drawn.trim() === "" ? (drawn.length ? drawn.replace(/ /g, "·") : "␣") : drawn;
}

/** Type anything and see the o200k tokens GPT-4o reads, with their ids. */
export function TokenizerPlayground() {
  const [tok, setTok] = useState<Tokenizer | null>(null);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState(DEFAULT_TEXT);
  const [cut, setCut] = useState(false);

  useEffect(() => {
    let live = true;
    loadTokenizer().then(
      (t) => live && setTok(t),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, []);

  const words = useMemo(() => {
    if (!tok) return [];
    const groups: { piece: Piece; i: number }[][] = [];
    pieces(tok.encode(text), tok.decode).forEach((piece, i) => {
      if (piece.startsWord || !groups.length) groups.push([]);
      groups[groups.length - 1].push({ piece, i });
    });
    return groups;
  }, [tok, text]);
  const count = words.reduce((n, w) => n + w.length, 0);
  const chars = charCount(text);

  return (
    <div className="lab-tokenizer">
      <label htmlFor="tok-input" className="mono-label">
        Text to tokenize
      </label>
      <textarea
        id="tok-input"
        className="lab-input"
        rows={3}
        value={text}
        onChange={(e) => {
          const next = clip(e.target.value);
          setCut(next !== e.target.value);
          setText(next);
        }}
      />
      {cut && <p className="lab-note">Showing the first {MAX_CHARS.toLocaleString("en-US")} characters.</p>}
      {failed ? (
        <p className="lab-note">Couldn't load the tokenizer. Check your connection and reload the page.</p>
      ) : !tok ? (
        <p className="lab-note">Loading the o200k tokenizer…</p>
      ) : (
        <>
          <p className="lab-stats" aria-live="polite">
            {count} tokens · {chars} characters · {count ? (chars / count).toFixed(1) : "0.0"} characters per token
          </p>
          <div className="lab-tokens" aria-label="Tokens">
            {words.map((word, w) => (
              <Fragment key={w}>
                {w > 0 ? " " : null}
                <span className="lab-word">
                  {word.map(({ piece, i }) => (
                    <span key={i} className={`lab-tok k${(i % 3) + 1}`} style={{ "--i": i } as CSSProperties}>
                      <span className="lab-tok__text">{shown(piece)}</span>
                      <span className="lab-tok__id">{piece.id}</span>
                    </span>
                  ))}
                </span>
              </Fragment>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
