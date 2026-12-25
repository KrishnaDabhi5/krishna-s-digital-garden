import type { ReactNode } from "react";
import { useInView } from "./useInView";

type Props = { children: ReactNode; as?: "section" | "div"; className?: string; "aria-labelledby"?: string };

/** A block that fades and rises 12 px the first time it scrolls into view. Without JavaScript it is simply there. */
export function Reveal({ children, as: Tag = "section", className, ...rest }: Props) {
  const { ref, inView } = useInView<HTMLElement>(0.15);
  return (
    <Tag ref={ref as never} className={["reveal", inView && "is-in", className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </Tag>
  );
}
