import { useEffect, useState } from "react";
import { easeOutCubic, prefersReducedMotion } from "@/lib/motion";
import { useInView } from "./useInView";

const COUNT_MS = 1300;

/** "~90%" → { prefix: "~", number: 90, suffix: "%" }; a value without digits gives null. */
export function splitMetric(value: string): { prefix: string; number: number; suffix: string } | null {
  const m = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(value);
  if (!m) return null;
  return { prefix: m[1], number: Number(m[2].replace(/,/g, "")), suffix: m[3] };
}

/**
 * A metric value that counts up once it is in view. The HTML holds the final value, and reduced motion keeps it.
 */
export function MetricCount({ value }: { value: string }) {
  const parts = splitMetric(value);
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [shown, setShown] = useState<number | null>(null);
  useEffect(() => {
    if (!parts || !inView || prefersReducedMotion()) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / COUNT_MS));
      setShown(p < 1 ? parts.number * easeOutCubic(p) : null);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    setShown(0);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value]);
  if (!parts || shown === null) return <span ref={ref} className="metric-count">{value}</span>;
  const decimals = (String(parts.number).split(".")[1] ?? "").length;
  const grouped = /\d,\d/.test(value);
  const n = Number(shown.toFixed(decimals));
  return (
    <span ref={ref} className="metric-count" aria-label={value}>
      {parts.prefix}
      {grouped ? n.toLocaleString("en-US", { minimumFractionDigits: decimals }) : n.toFixed(decimals)}
      {parts.suffix}
    </span>
  );
}
