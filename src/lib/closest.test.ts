import { it, expect } from 'vitest';
import { closestPages, knownPages, pathPieces } from './closest';

it('finds the page a typo meant', () => {
  expect(closestPages('/wrk')[0].path).toBe('/work');
  expect(closestPages('/abuot')[0].path).toBe('/about');
  expect(closestPages('/work/trafic-sign')[0].path).toBe('/work/traffic-sign-detection');
  expect(closestPages('/writing/etl-pipline')[0].path).toBe('/writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines');
});
it('returns three different pages', () => expect(new Set(closestPages('/x').map((p) => p.path)).size).toBe(3));
it('never suggests the requested path itself', () => expect(closestPages('/work').map((p) => p.path)).not.toContain('/work'));
it('titles every known page', () => {
  const pages = knownPages();
  expect(pages.find((p) => p.path === '/')?.title).toBe('Home');
  expect(pages.find((p) => p.path === '/work/traffic-sign-detection')?.title).toMatch(/Traffic-sign/);
  expect(pages.every((p) => p.title.length > 0)).toBe(true);
});
it('splits a path into pieces', () => {
  expect(pathPieces('/work/old-thing')).toEqual(['work', 'old', 'thing']);
  expect(pathPieces('/a_b.html/')).toEqual(['a', 'b', 'html']);
  expect(pathPieces('/')).toEqual([]);
});
