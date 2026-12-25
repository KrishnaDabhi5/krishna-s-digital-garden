import { it, expect } from 'vitest';
import { filterProjects, filtersToSearch, parseWorkFilters, projectOutcome, projectYear } from './workFilters';
import { getProject, projects } from './projects';

it('parses areas and kind, dropping unknown values', () =>
  expect(parseWorkFilters('?area=automation,llm-apps,nope&kind=client')).toEqual({ areas: ['automation', 'llm-apps'], kind: 'client' }));
it('treats a missing or unknown query as no filter', () => {
  expect(parseWorkFilters('')).toEqual({ areas: [], kind: null });
  expect(parseWorkFilters('?kind=boss')).toEqual({ areas: [], kind: null });
});
it('round-trips to a query string', () => {
  expect(filtersToSearch({ areas: ['automation'], kind: null })).toBe('?area=automation');
  expect(filtersToSearch({ areas: ['automation', 'llm-apps'], kind: 'client' })).toBe('?area=automation,llm-apps&kind=client');
  expect(filtersToSearch({ areas: [], kind: null })).toBe('');
});
it('matches any selected area and the kind', () =>
  expect(filterProjects(projects, { areas: ['automation'], kind: 'sparkbeta' }).map((p) => p.slug)).toEqual(['growth-automations']));
it('reads the year from the period', () => expect(projectYear(getProject('propertyloop-fund-data-chatbot')!)).toBe('2026'));
it('leads with the first metric, else the summary', () => {
  const p = getProject('traffic-sign-detection')!;
  expect(projectOutcome(p)).toBe(`${p.metrics[0].value} ${p.metrics[0].label}`);
  const brief = getProject('strategic-layer-ai-search')!;
  expect(projectOutcome(brief)).toBe(brief.summary);
});
