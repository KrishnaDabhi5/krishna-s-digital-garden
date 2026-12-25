import { useEffect, useRef, useState } from "react";

/** A thin bar at the top of the window that fills as the reader moves through the element `targetId`. Browser only. */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const [mounted, setMounted] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    let frame = 0;
    const update = () => {
      frame = 0;
      const target = document.getElementById(targetId);
      if (!target || !bar.current) return;
      const rect = target.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const progress = travel <= 0 ? (rect.top <= 0 ? 1 : 0) : Math.min(1, Math.max(0, -rect.top / travel));
      bar.current.style.transform = `scaleX(${progress})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [targetId, mounted]);

  if (!mounted) return null;
  return <div ref={bar} className="reading-progress" aria-hidden="true" />;
}
