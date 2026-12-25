import { AREA_LABELS, KIND_LABELS } from "@/content/projects";
import type { Area, Kind } from "@/content/schema";
import { hasFilters, NO_FILTERS, type WorkFilters } from "@/content/workFilters";

type Props = { filters: WorkFilters; onChange: (next: WorkFilters) => void };

/** Area chips toggle independently; kind chips pick one kind or none. */
export function FilterChips({ filters, onChange }: Props) {
  const toggleArea = (area: Area) =>
    onChange({ ...filters, areas: filters.areas.includes(area) ? filters.areas.filter((a) => a !== area) : [...filters.areas, area] });
  const toggleKind = (kind: Kind) => onChange({ ...filters, kind: filters.kind === kind ? null : kind });
  return (
    <div className="work-filters">
      <div role="group" aria-label="Filter by area" className="filter-chips">
        {(Object.keys(AREA_LABELS) as Area[]).map((area) => (
          <button key={area} type="button" aria-pressed={filters.areas.includes(area)} onClick={() => toggleArea(area)}>
            {AREA_LABELS[area]}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Filter by kind" className="filter-chips">
        {(Object.keys(KIND_LABELS) as Kind[]).map((kind) => (
          <button key={kind} type="button" aria-pressed={filters.kind === kind} onClick={() => toggleKind(kind)}>
            {KIND_LABELS[kind]}
          </button>
        ))}
        {hasFilters(filters) && (
          <button type="button" className="filter-chips__clear" onClick={() => onChange(NO_FILTERS)}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
