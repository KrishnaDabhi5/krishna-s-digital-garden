import { it, expect, vi } from 'vitest';
import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, useLocation } from 'react-router-dom';
import App from '@/App';
import { render as renderToHtml } from '@/entry-server';

const flags = { v7_startTransition: true, v7_relativeSplatPath: true };
const Where = () => <output data-testid="search">{useLocation().search}</output>;
const listed = (root: HTMLElement) => [...root.querySelectorAll('.project-list li[id]')].map((li) => li.id);

it('applies ?area= after load without a hydration warning', async () => {
  const container = document.createElement('div');
  container.innerHTML = renderToHtml('/work').html;
  document.body.append(container);
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
  let root: Root | undefined;
  await act(async () => {
    root = hydrateRoot(container, <HelmetProvider><MemoryRouter initialEntries={['/work?area=automation']} future={flags}><App /></MemoryRouter></HelmetProvider>);
  });
  expect(spy).not.toHaveBeenCalled();
  spy.mockRestore();
  expect(listed(container).sort()).toEqual(['growth-automations', 'job-hunt-automation']);
  expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent('Showing 2 of 12 projects');
  act(() => root?.unmount());
  container.remove();
});
it('toggles a chip and writes it to the URL', async () => {
  render(<HelmetProvider><MemoryRouter initialEntries={['/work']} future={flags}><App /><Where /></MemoryRouter></HelmetProvider>);
  const chip = within(screen.getByRole('group', { name: 'Filter by area' })).getByRole('button', { name: 'Search visibility' });
  await userEvent.click(chip);
  expect(chip).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByTestId('search')).toHaveTextContent('?area=search-visibility');
  expect(listed(document.body)).toEqual(['strategic-layer-ai-search']);
  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
  expect(screen.getByTestId('search')).toBeEmptyDOMElement();
  expect(listed(document.body)).toHaveLength(12);
});
it('clears the filters when a dimmed brief-project dot is opened, so its row is there to see', async () => {
  render(<HelmetProvider><MemoryRouter initialEntries={['/work?area=automation']} future={flags}><App /><Where /></MemoryRouter></HelmetProvider>);
  await act(async () => {});
  const dot = screen.getByRole('link', { name: /^Admin and user chatbots for a Thai/ });
  expect(dot).toHaveAttribute('data-dim');
  await userEvent.click(dot);
  expect(screen.getByTestId('search')).toBeEmptyDOMElement();
  expect(listed(document.body)).toContain('thai-real-estate-chatbots');
});
