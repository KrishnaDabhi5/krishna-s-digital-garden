import type { CSSProperties } from "react";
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
  return (
    <h1 className="hero-title" aria-label={text} style={{ "--t": temperature } as CSSProperties}>
      {tokens.map((token, i) => {
        const lead = token.text.startsWith(" ");
        const joinsNext = i < tokens.length - 1 && !tokens[i + 1].text.startsWith(" ");
        const className = [
          "tok",
          `k${(i % 3) + 1}`,
          token.italic && "italic",
          !lead && i > 0 && "join-l",
          joinsNext && "join-r",
        ]
          .filter(Boolean)
          .join(" ");
        const style = { "--i": i, "--r1": wobble(band, i, "r"), "--r2": wobble(band, i, "y") } as CSSProperties;
        return (
          <span key={`${band}:${i}`} className="tok-wrap">
            {lead ? " " : null}
            <span className={className} aria-hidden="true" data-ids={token.ids.join(" ")} style={style}>
              {lead ? token.text.slice(1) : token.text}
            </span>
          </span>
        );
      })}
      <span key={`caret:${band}`} className="caret" aria-hidden="true" style={{ "--i": tokens.length } as CSSProperties} />
    </h1>
  );
}
