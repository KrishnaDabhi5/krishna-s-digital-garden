import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/** True once the element has been `threshold` in view (at once with reduced motion or no IntersectionObserver). */
export function useInView<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries, self) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        self.disconnect();
        setInView(true);
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, inView };
}
