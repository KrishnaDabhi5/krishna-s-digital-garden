import { it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { getPosts } from '@/content/posts';

const at = (path: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter></HelmetProvider>);
const rows = () => within(screen.getByRole('list', { name: 'All posts' })).getAllByRole('article');

it('features the newest local post when none is flagged', () => {
  at('/writing');
  const featured = screen.getByRole('region', { name: 'Featured post' });
  expect(within(featured).getByRole('link', { name: /ETL Pipeline Best Practices: Lessons From Building Real Pipelines/ }))
    .toHaveAttribute('href', '/writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines');
  expect(rows().some((r) => r.textContent?.includes('ETL Pipeline Best Practices'))).toBe(false);
});
it('marks Medium posts and links them out', () => {
  at('/writing');
  const medium = getPosts().find((p) => p.id === 'medium-a544419b36f9')!;
  const link = screen.getByRole('link', { name: medium.title });
  expect(link).toHaveAttribute('href', medium.externalUrl);
  expect(link).toHaveAttribute('target', '_blank');
  expect(link.closest('article')).toHaveTextContent('on Medium ↗');
});
it('shows reading time and tokens for local posts', () => {
  at('/writing');
  const row = screen.getByRole('link', { name: 'Building ML Models from Scratch' }).closest('article')!;
  expect(row.textContent).toMatch(/\d+ min read · [\d,]+ tokens/);
});
it('filters by search and by tag', async () => {
  at('/writing');
  await userEvent.type(screen.getByRole('searchbox', { name: 'Search posts' }), 'power bi');
  expect(rows().map((r) => within(r).getByRole('heading').textContent)).toEqual(['Power BI in 2026: Why It Is Still the Best Tool for Business Dashboards']);
  await userEvent.clear(screen.getByRole('searchbox', { name: 'Search posts' }));
  const ml = within(screen.getByRole('group', { name: 'Filter by tag' })).getByRole('button', { name: 'ML' });
  await userEvent.click(ml);
  expect(ml).toHaveAttribute('aria-pressed', 'true');
  const titles = rows().map((r) => within(r).getByRole('heading').textContent);
  expect(titles.length).toBeGreaterThan(0);
  titles.forEach((t) => expect(getPosts().find((p) => p.title === t)!.tags.map((x) => x.toLowerCase())).toContain('ml'));
});
