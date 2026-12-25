import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { prefersReducedMotion } from "@/lib/motion";

const COUNT_MS = 1300;
const easeOut = (p: number) => 1 - (1 - p) ** 3;
const finals = () => profile.proof.map((stat) => stat.value);
/** "up to " reads as a small label; a numeric prefix such as "20–" stays part of the number. */
const isWordPrefix = (prefix: string) => /\p{L}/u.test(prefix);

/**
 * Four numbers from the résumé that count up the first time they scroll into view.
 * The prerendered HTML holds the final values, so they read right without JavaScript.
 */
export function ProofStrip() {
  const ref = useRef<HTMLElement>(null);
  const [values, setValues] = useState(finals);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const strip = ref.current;
    if (!strip) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }
    let frame = 0;
    const observer = new IntersectionObserver(
      (entries, self) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        self.disconnect();
        const start = performance.now();
        const target = finals();
        setValues(target.map(() => 0));
        setRevealed(true);
        const step = (now: number) => {
          const p = Math.min(1, Math.max(0, (now - start) / COUNT_MS));
          setValues(target.map((value) => Math.round(value * easeOut(p))));
          if (p < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.35 },
    );
    observer.observe(strip);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={ref} className={revealed ? "proof is-revealed" : "proof"} aria-label="Results">
      {profile.proof.map((stat, i) => {
        const prefix = stat.prefix ?? "";
        const body: ReactNode = (
          <>
            <span className="stat__num">
              {prefix && isWordPrefix(prefix) ? <span className="stat__prefix">{prefix.trim()} </span> : prefix}
              {values[i]}
              {stat.suffix}
            </span>
            <span className="stat__label">{stat.label}</span>
          </>
        );
        return (
          <div key={stat.label} className="stat">
            {stat.href ? (
              <Link to={stat.href} className="stat__body stat__body--link">
                {body}
              </Link>
            ) : (
              <div className="stat__body">{body}</div>
            )}
            <a className="stat__source" href={site.resumeUrl} target="_blank" rel="noopener noreferrer">
              Source: {stat.source}
            </a>
          </div>
        );
      })}
    </section>
  );
}
