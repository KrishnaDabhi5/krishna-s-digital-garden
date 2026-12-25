import { it, expect, vi, afterEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { render as renderToHtml } from '@/entry-server';

const at = (path: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter></HelmetProvider>);
const headerAsk = () => within(screen.getByRole('banner')).getByRole('button', { name: 'Ask Krishna' });
const ask = async (q: string) => {
  const box = await screen.findByRole('textbox', { name: 'Your question' });
  await userEvent.clear(box);
  await userEvent.type(box, q);
  await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
};

afterEach(() => vi.restoreAllMocks());

it('opens with Ctrl+K and answers a suggestion with citations', async () => {
  at('/');
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
  const dialog = await screen.findByRole('dialog', { name: 'Ask Krishna' });
  await userEvent.click(await within(dialog).findByRole('button', { name: 'Are you open to remote work?' }));
  const answer = await screen.findByRole('region', { name: 'Answer' });
  expect(answer).toHaveTextContent(/remote/i);
  const cite = within(answer).getAllByRole('link', { name: '[1]' })[0];
  expect(cite.getAttribute('href')).toMatch(/^\//);
});
it('toggles closed with Ctrl+K again', async () => {
  at('/');
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
  await screen.findByRole('dialog', { name: 'Ask Krishna' });
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
it('closes with Esc and puts focus back on the header button', async () => {
  at('/');
  await userEvent.click(headerAsk());
  await screen.findByRole('dialog', { name: 'Ask Krishna' });
  await userEvent.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(document.activeElement).toBe(headerAsk());
});
it('says "not in my notes" with a Contact link', async () => {
  at('/');
  await userEvent.click(headerAsk());
  await ask('favourite pizza');
  const answer = await screen.findByRole('region', { name: 'Answer' });
  expect(answer).toHaveTextContent("That's not in my notes.");
  expect(within(answer).getByRole('link', { name: 'Ask me directly →' })).toHaveAttribute('href', '/contact');
});
it('closes and opens the page when a citation is clicked', async () => {
  at('/');
  await userEvent.click(headerAsk());
  await ask('traffic sign detection accuracy');
  const answer = await screen.findByRole('region', { name: 'Answer' });
  await userEvent.click(within(answer).getAllByRole('link', { name: '[1]' })[0]);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/traffic/i);
});
it('shows the trace and the top passages with their sources', async () => {
  at('/');
  await userEvent.click(headerAsk());
  await ask('PropertyLoop take-home');
  const answer = await screen.findByRole('region', { name: 'Answer' });
  expect(answer).toHaveTextContent(/BM25 over \d+ passages/);
  expect(within(answer).getByRole('list', { name: 'Top passages' })).toHaveTextContent('Fund-data chatbot for PropertyLoop');
});
it('sends nothing the visitor typed anywhere', async () => {
  const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(''));
  const openSpy = vi.spyOn(XMLHttpRequest.prototype, 'open');
  const beacon = vi.fn(() => true);
  Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true });
  at('/');
  await userEvent.click(headerAsk());
  await ask('secret-question-xyz');
  await screen.findByRole('region', { name: 'Answer' });
  for (const spy of [fetchSpy, openSpy, beacon]) expect(JSON.stringify((spy as { mock: { calls: unknown[] } }).mock.calls)).not.toContain('secret-question-xyz');
});
it('keeps the footer promise', async () => {
  at('/');
  await userEvent.click(headerAsk());
  expect(await screen.findByText('Runs in your browser. Nothing you type leaves this page.')).toBeInTheDocument();
});
it('renders no shortcut label on the server', () => expect(renderToHtml('/').html).not.toMatch(/Ctrl K|⌘K/));
it('shows the shortcut once the page is running', async () => {
  at('/');
  expect(await within(screen.getByRole('banner')).findByText('Ctrl K')).toBeInTheDocument();
});
it('opens from a case study with questions about that project', async () => {
  at('/work/traffic-sign-detection');
  await userEvent.click(screen.getByRole('button', { name: 'Ask about this project' }));
  const dialog = await screen.findByRole('dialog', { name: 'Ask Krishna' });
  expect(within(dialog).getAllByRole('button', { name: /Traffic-sign detection with YOLOv8/ })).toHaveLength(3);
});
it('opens from the 404 page', async () => {
  at('/no-such-page');
  await userEvent.click(await screen.findByRole('button', { name: 'Or ask me where it went' }));
  expect(await screen.findByRole('dialog', { name: 'Ask Krishna' })).toBeInTheDocument();
});
it('prerenders the case-study ask button as a plain button', () =>
  expect(renderToHtml('/work/traffic-sign-detection').html).toMatch(/<button[^>]*type="button"[^>]*>Ask about this project<\/button>/));
