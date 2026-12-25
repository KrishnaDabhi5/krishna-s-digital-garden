import { it, expect, vi } from 'vitest';
import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { screen, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { render as renderToHtml } from '@/entry-server';

const flags = { v7_startTransition: true, v7_relativeSplatPath: true };

it('hydrates 404.html at any path without a warning and describes that path', async () => {
  const container = document.createElement('div');
  container.innerHTML = renderToHtml('/__missing__').html;
  document.body.append(container);
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
  let root: Root | undefined;
  await act(async () => {
    root = hydrateRoot(container, <HelmetProvider><MemoryRouter initialEntries={['/work/trafic-sign']} future={flags}><App /></MemoryRouter></HelmetProvider>);
  });
  const calls = spy.mock.calls.map((c) => c.slice(0, 4).map(String).join(" | ").slice(0, 400));
  spy.mockRestore();
  expect(calls).toEqual([]);
  const tokens = screen.getByRole('list', { name: 'The path you asked for' });
  expect(within(tokens).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['work', 'trafic', 'sign']);
  const suggestions = within(screen.getByRole('navigation', { name: 'Did you mean' })).getAllByRole('link');
  expect(suggestions[0]).toHaveAttribute('href', '/work/traffic-sign-detection');
  expect(screen.getByRole('link', { name: 'Back to the real site →' })).toHaveAttribute('href', '/');
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  act(() => root?.unmount());
  container.remove();
});
it('renders no path-dependent tokens on the server', () => {
  const { html } = renderToHtml('/__missing__');
  expect(html).not.toContain('__missing__');
  expect(html).toContain('Hallucination detected.');
});
it('marks no menu item current on a 404, but still marks Work on a real project page', () => {
  const at = (path: string) => renderToHtml(path).html;
  expect(at('/work/old-thing')).not.toContain('aria-current="page"');
  expect(at('/work/traffic-sign-detection')).toMatch(/<a[^>]*aria-current="page"[^>]*href="\/work"|<a[^>]*href="\/work"[^>]*aria-current="page"/);
});
