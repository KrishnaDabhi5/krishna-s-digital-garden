import { useId, type CSSProperties } from "react";
import type { Diagram } from "@/content/schema";
import { useInView } from "./useInView";

const CELL_W = 220;
const CELL_H = 96;
const BOX_W = 184;
const BOX_H = 64;
const PAD = 8;

/** Breaks a label into lines of about 22 characters, at spaces. */
function wrap(label: string, max = 22): string[] {
  const lines: string[] = [];
  for (const word of label.split(" ")) {
    const last = lines[lines.length - 1];
    if (last && (last + " " + word).length <= max) lines[lines.length - 1] = last + " " + word;
    else lines.push(word);
  }
  return lines;
}

/**
 * The project's architecture as boxes and arrows. The arrows draw themselves, one after another, once the
 * figure is in view; a hidden list gives screen readers each step as "from → to".
 */
export function ArchitectureDiagram({ diagram, title }: { diagram: Diagram; title: string }) {
  const captionId = useId();
  const { ref, inView } = useInView<HTMLElement>();
  const byId = new Map(diagram.nodes.map((n) => [n.id, n]));
  const cols = Math.max(...diagram.nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...diagram.nodes.map((n) => n.row)) + 1;
  const width = cols * CELL_W - (CELL_W - BOX_W) + PAD * 2;
  const height = rows * CELL_H - (CELL_H - BOX_H) + PAD * 2;
  const box = (n: Diagram["nodes"][number]) => ({ x: PAD + n.col * CELL_W, y: PAD + n.row * CELL_H });

  return (
    <figure ref={ref} className={inView ? "arch is-drawn" : "arch"}>
      <div className="arch__scroll">
        <svg role="img" aria-labelledby={captionId} viewBox={`0 0 ${width} ${height}`} width={width} height={height}>
          <title>{`${title}: how it fits together`}</title>
          <defs>
            <marker id={`${captionId}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" className="arch__head" />
            </marker>
          </defs>
          {diagram.edges.map((e, i) => {
            const a = box(byId.get(e.from)!);
            const b = box(byId.get(e.to)!);
            const sameCol = a.x === b.x;
            const x1 = sameCol ? a.x + BOX_W / 2 : a.x + BOX_W;
            const y1 = sameCol ? (b.y > a.y ? a.y + BOX_H : a.y) : a.y + BOX_H / 2;
            const x2 = sameCol ? b.x + BOX_W / 2 : b.x;
            const y2 = sameCol ? (b.y > a.y ? b.y : b.y + BOX_H) : b.y + BOX_H / 2;
            const mid = (x1 + x2) / 2;
            const d = sameCol ? `M${x1} ${y1} L${x2} ${y2}` : `M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2 - 2} ${y2}`;
            return (
              <path
                key={`${e.from}-${e.to}`}
                d={d}
                pathLength={1}
                className="edge"
                markerEnd={`url(#${captionId}-arrow)`}
                style={{ "--e": i } as CSSProperties}
              />
            );
          })}
          {diagram.nodes.map((n) => {
            const { x, y } = box(n);
            const lines = wrap(n.label);
            return (
              <g key={n.id} className="arch__node">
                <rect x={x} y={y} width={BOX_W} height={BOX_H} rx={12} />
                <text x={x + BOX_W / 2} y={y + BOX_H / 2 - ((lines.length - 1) * 16) / 2} textAnchor="middle" dominantBaseline="middle">
                  {lines.map((line, i) => (
                    <tspan key={i} x={x + BOX_W / 2} dy={i === 0 ? 0 : 16}>
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption id={captionId} className="mono-label arch__caption">
        How it fits together
      </figcaption>
      <ol className="sr-only">
        {diagram.edges.map((e) => (
          <li key={`${e.from}-${e.to}`}>{`${byId.get(e.from)!.label} → ${byId.get(e.to)!.label}`}</li>
        ))}
      </ol>
    </figure>
  );
}
