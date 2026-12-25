import { AREA_LABELS } from "./projects";
import type { Area, Project } from "./schema";

export type MapPoint = { x: number; y: number };
export type ProjectMapData = { method: "similarity" | "topic"; points: Record<string, MapPoint> };

/** Where each topic sits when the map is grouped by topic, and where a project without a stored point goes. */
export const AREA_CENTRES: Record<Area, MapPoint> = {
  "rag-chatbots": { x: 0.22, y: 0.3 },
  automation: { x: 0.5, y: 0.2 },
  "search-visibility": { x: 0.8, y: 0.3 },
  "vision-generative": { x: 0.22, y: 0.72 },
  "data-analytics": { x: 0.5, y: 0.82 },
  "llm-apps": { x: 0.8, y: 0.72 },
};

const LO = 0.08;
const HI = 0.92;
const round = (v: number) => Math.round(v * 1000) / 1000;

const words = (p: Project) =>
  [p.title, p.summary, ...p.tags, ...p.areas.map((a) => AREA_LABELS[a])]
    .join(" ")
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 3);

/** TF-IDF vectors (idf = ln(N / df)), L2-normalised, then pairwise cosine distances. */
function cosineDistances(list: Project[]): number[][] {
  const docs = list.map(words);
  const df = new Map<string, number>();
  docs.forEach((d) => new Set(d).forEach((w) => df.set(w, (df.get(w) ?? 0) + 1)));
  const vectors = docs.map((d) => {
    const v = new Map<string, number>();
    d.forEach((w) => v.set(w, (v.get(w) ?? 0) + 1));
    for (const [w, tf] of v) v.set(w, tf * Math.log(list.length / df.get(w)!));
    const norm = Math.sqrt([...v.values()].reduce((s, x) => s + x * x, 0)) || 1;
    for (const [w, x] of v) v.set(w, x / norm);
    return v;
  });
  return vectors.map((a) =>
    vectors.map((b) => {
      let dot = 0;
      for (const [w, x] of a) dot += x * (b.get(w) ?? 0);
      return Math.max(0, 1 - dot);
    }),
  );
}

/** The leading eigenpair of a symmetric matrix by power iteration from [1, 2, …, N]. */
function leadingEigen(m: number[][]): { value: number; vector: number[] } {
  const n = m.length;
  let v = Array.from({ length: n }, (_, i) => i + 1);
  let value = 0;
  for (let iter = 0; iter < 200; iter++) {
    const w = m.map((row) => row.reduce((s, x, j) => s + x * v[j], 0));
    const norm = Math.sqrt(w.reduce((s, x) => s + x * x, 0));
    if (norm === 0) return { value: 0, vector: v.map(() => 0) };
    v = w.map((x) => x / norm);
    value = v.reduce((s, x, i) => s + x * m[i].reduce((t, y, j) => t + y * v[j], 0), 0);
  }
  return { value, vector: v };
}

/** Classical MDS: double-centre the squared distances and keep the top two eigenvectors. */
function classicalMds(d: number[][]): MapPoint[] | null {
  const n = d.length;
  const sq = d.map((row) => row.map((x) => x * x));
  const rowMean = sq.map((row) => row.reduce((s, x) => s + x, 0) / n);
  const all = rowMean.reduce((s, x) => s + x, 0) / n;
  const b = sq.map((row, i) => row.map((x, j) => -0.5 * (x - rowMean[i] - rowMean[j] + all)));
  const first = leadingEigen(b);
  const deflated = b.map((row, i) => row.map((x, j) => x - first.value * first.vector[i] * first.vector[j]));
  const second = leadingEigen(deflated);
  if (first.value <= 1e-9 || second.value <= 1e-9) return null;
  return first.vector.map((x, i) => ({ x: x * Math.sqrt(first.value), y: second.vector[i] * Math.sqrt(second.value) }));
}

function scaleIntoMap(points: MapPoint[]): MapPoint[] {
  const fit = (values: number[]) => {
    const min = Math.min(...values);
    const span = Math.max(...values) - min || 1;
    return values.map((v) => round(LO + ((v - min) / span) * (HI - LO)));
  };
  const xs = fit(points.map((p) => p.x));
  const ys = fit(points.map((p) => p.y));
  return points.map((_, i) => ({ x: xs[i], y: ys[i] }));
}

/** Mean on-map distance between projects that share an area, and between projects that share none. */
export function meanDistances(list: Project[], points: Record<string, MapPoint>): { same: number; different: number } {
  const same: number[] = [];
  const different: number[] = [];
  list.forEach((a, i) =>
    list.slice(i + 1).forEach((b) => {
      const pa = points[a.slug];
      const pb = points[b.slug];
      const dist = Math.hypot(pa.x - pb.x, pa.y - pb.y);
      (a.areas.some((x) => b.areas.includes(x)) ? same : different).push(dist);
    }),
  );
  const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : NaN);
  return { same: mean(same), different: mean(different) };
}

/** Each topic's projects on a small circle around its centre, in project order. */
function topicLayout(list: Project[]): Record<string, MapPoint> {
  const byArea = new Map<Area, Project[]>();
  [...list].sort((a, b) => a.order - b.order).forEach((p) => byArea.set(p.areas[0], [...(byArea.get(p.areas[0]) ?? []), p]));
  const points: Record<string, MapPoint> = {};
  for (const [area, group] of byArea) {
    const c = AREA_CENTRES[area];
    group.forEach((p, i) => {
      const angle = (2 * Math.PI * i) / group.length - Math.PI / 2;
      const r = group.length > 1 ? 0.07 : 0;
      points[p.slug] = { x: round(c.x + r * Math.cos(angle)), y: round(c.y + r * Math.sin(angle)) };
    });
  }
  return points;
}

/**
 * Positions for the Work map. Similar projects sit closer: text similarity (TF-IDF, cosine) projected to 2-D
 * with classical MDS. If that layout doesn't keep same-topic projects closer than the rest, it groups by topic instead.
 */
export function computeProjectMap(list: Project[]): ProjectMapData {
  const coords = list.length >= 3 ? classicalMds(cosineDistances(list)) : null;
  if (coords) {
    const scaled = scaleIntoMap(coords);
    const points = Object.fromEntries(list.map((p, i) => [p.slug, scaled[i]]));
    const { same, different } = meanDistances(list, points);
    if (same < different) return { method: "similarity", points };
  }
  return { method: "topic", points: topicLayout(list) };
}

/** A project's stored point, else its first area's centre (so a project added without `npm run map` still shows). */
export function mapPoint(p: Project, map: ProjectMapData): MapPoint {
  return map.points[p.slug] ?? AREA_CENTRES[p.areas[0]];
}
