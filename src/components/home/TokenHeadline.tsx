import { Fragment, type CSSProperties } from "react";
import headline from "@/content/generated/headline-tokens.json";
import type { Band } from "@/content/hero";

/** FNV-1a with a murmur finish: the same key always gives the same number, on the server and in the browser. */
function hash(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** A stable value in [-1, 1] for this token, so the prerendered page and the hydrated one tilt alike. */
const wobble = (band: Band, index: number, axis: string) => Number(((hash(`${band}:${index}:${axis}`) / 0xffffffff) * 2 - 1).toFixed(3));

type Props = { band: Band; temperature: number };

/**
 * The headline drawn as the model sees it: one tinted chip per real o200k token.
 * Screen readers and crawlers get the plain sentence; the chips are decoration.
 */
export function TokenHeadline({ band, temperature }: Props) {
  const { text, tokens } = headline.bands[band];
  // A word starts at every token with a leading space. Its tokens share one unbreakable group,
  // because browsers may otherwise break a line between two inline-block tokens ("L / LMs,").
  const words: { token: (typeof tokens)[number]; i: number }[][] = [];
  tokens.forEach((token, i) => {
    if (i === 0 || token.text.startsWith(" ")) words.push([]);
    words[words.length - 1].push({ token, i });
  });
  return (
    <h1 className="hero-title" aria-label={text} style={{ "--t": temperature } as CSSProperties}>
      {words.map((word, w) => (
        <Fragment key={`${band}:w${w}`}>
          {w > 0 ? " " : null}
          <span className="tok-word">
            {word.map(({ token, i }, j) => {
              const lead = token.text.startsWith(" ");
              const className = ["tok", `k${(i % 3) + 1}`, token.italic && "italic", j > 0 && "join-l", j < word.length - 1 && "join-r"]
                .filter(Boolean)
                .join(" ");
              const style = { "--i": i, "--r1": wobble(band, i, "r"), "--r2": wobble(band, i, "y") } as CSSProperties;
              return (
                <span key={`${band}:${i}`} className={className} aria-hidden="true" data-ids={token.ids.join(" ")} style={style}>
                  {lead ? token.text.slice(1) : token.text}
                </span>
              );
            })}
          </span>
        </Fragment>
      ))}
      <span key={`caret:${band}`} className="caret" aria-hidden="true" style={{ "--i": tokens.length } as CSSProperties} />
    </h1>
  );
}
