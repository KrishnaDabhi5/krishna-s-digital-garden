import { useEffect, useState, type CSSProperties } from "react";
import { HERO } from "@/content/hero";
import { prefersReducedMotion } from "@/lib/motion";

const WIDTHS = [432, 648, 864];
const SIZES = {
  hero: "(max-width: 980px) min(calc(100vw - 48px), 380px), 440px",
  about: "(max-width: 980px) min(calc(100vw - 48px), 520px), 520px",
};
const srcSet = (ext: "avif" | "webp") => WIDTHS.map((w) => `/images/portrait/portrait-${w}.${ext} ${w}w`).join(", ");

/** The scan line takes SCAN_MS top to bottom; a box appears as it passes the box's top edge. */
const SCAN_MS = 1350;
const COUNT_MS = 500;
const revealAt = (y: number) => 180 + (SCAN_MS * y) / 100;
const finalConfidences = () => HERO.detections.map((d) => d.conf);
const easeOut = (p: number) => 1 - (1 - p) ** 3;

// React 18 does not know `fetchPriority` yet; the lowercase attribute passes straight through.
const highPriority = { fetchpriority: "high" };

type Props = {
  temperature: number;
  /** What each box says on focus or hover, by label. With notes the boxes become buttons screen readers can reach. */
  notes?: Record<string, string>;
  variant?: "hero" | "about";
};

/**
 * The portrait with YOLO-style boxes. The caption says it is an overlay in the style of the
 * YOLOv8 project, never a live run. Without JavaScript the boxes are simply there.
 */
export function DetectionPortrait({ temperature, notes, variant = "hero" }: Props) {
  const playful = temperature >= 1;
  const [run, setRun] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [shown, setShown] = useState(() => HERO.detections.map(() => false));
  // Start at the final values, so the prerendered HTML reads complete.
  const [confidences, setConfidences] = useState(finalConfidences);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(HERO.detections.map(() => true));
      setConfidences(finalConfidences());
      return;
    }
    const starts: (number | undefined)[] = HERO.detections.map(() => undefined);
    const timers: number[] = [];
    let frame = 0;
    const tick = () => {
      frame = requestAnimationFrame(() => {
        const now = performance.now();
        setConfidences(
          HERO.detections.map((d, i) => {
            const start = starts[i];
            return start === undefined ? 0 : d.conf * easeOut(Math.min(1, (now - start) / COUNT_MS));
          }),
        );
        if (starts.some((start) => start !== undefined && now - start < COUNT_MS)) tick();
      });
    };
    setShown(HERO.detections.map(() => false));
    setConfidences(HERO.detections.map(() => 0));
    setScanning(true);
    timers.push(window.setTimeout(() => setScanning(false), SCAN_MS));
    HERO.detections.forEach((d, i) => {
      timers.push(
        window.setTimeout(() => {
          starts[i] = performance.now();
          setShown((prev) => prev.map((on, j) => on || j === i));
          cancelAnimationFrame(frame);
          tick();
        }, revealAt(d.box.y)),
      );
    });
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(frame);
    };
  }, [run]);

  return (
    <figure className={variant === "about" ? "portrait portrait--about" : "portrait"}>
      <div className="portrait__stage">
        <div className="portrait__frame">
          <picture>
            <source type="image/avif" srcSet={srcSet("avif")} sizes={SIZES[variant]} />
            <source type="image/webp" srcSet={srcSet("webp")} sizes={SIZES[variant]} />
            <img
              src="/images/portrait/portrait-864.jpg"
              width={864}
              height={1152}
              alt="Krishna Dabhi in a coffee-brown suit, holding a laptop"
              {...(variant === "hero" ? highPriority : {})}
            />
          </picture>
          <div key={run} className={scanning ? "scan run" : "scan"} aria-hidden="true" />
        </div>
        <div className="det-boxes" aria-hidden={notes ? undefined : true}>
          {HERO.detections.map((d, i) => {
            const className = ["det-box", shown[i] && "on", d.box.x + d.box.w / 2 > 50 && "det-box--right"].filter(Boolean).join(" ");
            const style = { "--x": `${d.box.x}%`, "--y": `${d.box.y}%`, "--w": `${d.box.w}%`, "--h": `${d.box.h}%` } as CSSProperties;
            return (
              <div key={d.label} className={className} style={style}>
                <span className="det-tag" aria-hidden={notes ? true : undefined}>
                  <span>{playful ? d.playful : d.label}</span>
                  <span>{confidences[i].toFixed(2)}</span>
                </span>
                {notes?.[d.label] && (
                  <>
                    <button type="button" className="det-box__hit" aria-label={`${d.label}: ${notes[d.label]}`} />
                    <span className="det-note" aria-hidden="true">
                      {notes[d.label]}
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <figcaption>
        <span>{HERO.caption}</span>
        <button type="button" onClick={() => setRun((r) => r + 1)}>
          <span aria-hidden="true">↻</span> run again
        </button>
      </figcaption>
    </figure>
  );
}
