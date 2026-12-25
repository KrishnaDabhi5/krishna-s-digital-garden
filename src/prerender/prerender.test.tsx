import { it, expect, vi } from 'vitest';
import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { render } from '@/entry-server';
import { getPrerenderRoutes } from './routes';

it('lists each page once, with full projects and local posts only', () => {
  const r = getPrerenderRoutes();
  expect(r.slice(0, 7)).toEqual(['/', '/services', '/work', '/lab', '/writing', '/about', '/contact']);
  expect(r).toContain('/work/propertyloop-fund-data-chatbot');
  expect(r).not.toContain('/work/ai-trip-planner');
  expect(r.filter((x) => x.startsWith('/writing/'))).toHaveLength(8);
  expect(new Set(r).size).toBe(r.length);
});
it('renders real HTML and head tags for crawlers', () => {
  const { html, head } = render('/about');
  expect(html).toContain('Artificial Intelligence Engineer');
  expect(head).toContain('About · Krishna Dabhi</title>');
  expect(head).toContain('href="https://krishnadabhi.vercel.app/about"');
  expect(head).toContain('application/ld+json');
  expect(render('/').html).toMatch(/href="\/work"/);
});
it.each(['/about', '/'])('hydrates prerendered %s in night mode without warnings', async (path) => {
  document.documentElement.classList.add('js', 'dark');
  const container = document.createElement('div');
  container.innerHTML = render(path).html;
  document.body.append(container);
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
  let root: Root | undefined;
  await act(async () => { root = hydrateRoot(container, <HelmetProvider><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter></HelmetProvider>); });
  expect(spy).not.toHaveBeenCalled();
  spy.mockRestore();
  act(() => root?.unmount());
  container.remove();
});
