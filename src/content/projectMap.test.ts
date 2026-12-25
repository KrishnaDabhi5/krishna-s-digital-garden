import { it, expect } from 'vitest';
import json from './generated/project-map.json';
import { AREA_CENTRES, computeProjectMap, mapPoint, type ProjectMapData } from './projectMap';

const generated = json as ProjectMapData;
import { projects } from './projects';

it('is in sync with the projects (run npm run map after editing one)', () => expect(generated).toEqual(computeProjectMap(projects)));
it('places every project inside the map', () => {
  expect(Object.keys(generated.points).sort()).toEqual(projects.map((p) => p.slug).sort());
  Object.values(generated.points).forEach(({ x, y }) =>
    [x, y].forEach((v) => { expect(v).toBeGreaterThanOrEqual(0.08); expect(v).toBeLessThanOrEqual(0.92); }));
});
it('places a project without coordinates at its area centre', () =>
  expect(mapPoint({ ...projects[0], slug: 'brand-new', areas: ['automation'] }, generated)).toEqual(AREA_CENTRES.automation));
it('is deterministic', () => expect(computeProjectMap(projects)).toEqual(computeProjectMap(projects)));
it('groups by topic when there are too few projects to compare', () =>
  expect(computeProjectMap(projects.slice(0, 2)).method).toBe('topic'));
