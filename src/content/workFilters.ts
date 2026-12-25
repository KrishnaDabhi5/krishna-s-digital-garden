import { AreaSchema, KindSchema, type Area, type Kind, type Project } from "./schema";

/** The Work page's filters, as kept in the URL: ?area=a,b&kind=k. */
export type WorkFilters = { areas: Area[]; kind: Kind | null };

export const NO_FILTERS: WorkFilters = { areas: [], kind: null };

/** Reads ?area= (a comma list) and ?kind= (one value); unknown values are dropped. */
export function parseWorkFilters(search: string): WorkFilters {
  const query = new URLSearchParams(search);
  const areas = (query.get("area") ?? "")
    .split(",")
    .map((a) => a.trim())
    .filter((a): a is Area => AreaSchema.safeParse(a).success);
  const kind = KindSchema.safeParse(query.get("kind"));
  return { areas: [...new Set(areas)], kind: kind.success ? kind.data : null };
}

/** "" when nothing is set, else "?area=a,b&kind=k" (commas left readable). */
export function filtersToSearch(f: WorkFilters): string {
  const parts = [];
  if (f.areas.length) parts.push(`area=${f.areas.join(",")}`);
  if (f.kind) parts.push(`kind=${f.kind}`);
  return parts.length ? `?${parts.join("&")}` : "";
}

export const hasFilters = (f: WorkFilters) => f.areas.length > 0 || f.kind !== null;

/** A project matches when it shares any selected area (or none is selected) and has the kind (or none is selected). */
export function filterProjects(list: Project[], f: WorkFilters): Project[] {
  return list.filter((p) => (f.areas.length === 0 || p.areas.some((a) => f.areas.includes(a))) && (f.kind === null || p.kind === f.kind));
}

/** The last four-digit year in the project's period, if any. */
export function projectYear(p: Project): string | null {
  const years = p.period?.match(/\b(19|20)\d{2}\b/g);
  return years ? years[years.length - 1] : null;
}

/** One line on what the project achieved: its first metric, else its summary. */
export function projectOutcome(p: Project): string {
  const m = p.metrics[0];
  return m ? `${m.value} ${m.label}` : p.summary;
}
