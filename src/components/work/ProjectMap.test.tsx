import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import generated from '@/content/generated/project-map.json';
import { projects } from '@/content/projects';
import { NO_FILTERS } from '@/content/workFilters';
import { ProjectMap } from './ProjectMap';

const draw = (filters = NO_FILTERS) =>
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><ProjectMap projects={projects} filters={filters} /></MemoryRouter>);
const dots = () => screen.getAllByRole('link');

it('gives every project a focusable, described dot', () => {
  draw();
  expect(dots()).toHaveLength(12);
  expect(screen.getByRole('link', { name: 'Traffic-sign detection with YOLOv8 — Vision & generative' })).toHaveAttribute('href', '/work/traffic-sign-detection');
  expect(screen.getByRole('link', { name: 'SEO, AEO & GEO for Strategic Layer — Search visibility' })).toHaveAttribute('href', '/work/strategic-layer-ai-search');
  expect(screen.getByRole('link', { name: 'AI face swap in a Flutter app — Vision & generative' })).toHaveAttribute('href', '#flutter-face-swap');
  dots().forEach((a) => {
    const card = document.getElementById(a.getAttribute('aria-describedby')!);
    expect(card?.textContent).toMatch(/Open case study|See in the list/);
  });
});
it('orders dots top to bottom, then left to right', () => {
  draw();
  const ys = dots().map((a) => parseFloat((a as HTMLElement).style.top));
  expect([...ys].sort((p, q) => p - q)).toEqual(ys);
});
it('dims what the filters exclude but keeps it reachable', () => {
  draw({ areas: ['automation'], kind: null });
  const dimmed = dots().filter((a) => a.hasAttribute('data-dim'));
  expect(dimmed).toHaveLength(10);
  dimmed.forEach((a) => expect(a).not.toHaveAttribute('tabindex', '-1'));
});
it('says how the map was made', () => {
  draw();
  expect(screen.getByRole('figure')).toHaveTextContent(generated.method === 'similarity' ? 'TF-IDF' : 'grouped by topic');
});
