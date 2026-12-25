import { useEffect, useState } from "react";

/** Window light by day, a warm glow by night, and a light film grain. Decorative only. */
export function Ambient() {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const update = () => setPaused(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return (
    <div className="ambient" aria-hidden="true" data-paused={paused ? "" : undefined}>
      <div className="ambient__beams" />
      <div className="ambient__grain" />
    </div>
  );
}
