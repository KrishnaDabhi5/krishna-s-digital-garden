import { it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { DEFAULTS } from '@/ask/engine';
import { GOOD } from '@/lab/pageCheck.fixture';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { render as renderToHtml } from '@/entry-server';

const at = (path: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter></HelmetProvider>);

it('lists three live demos under one h1', () => {
  at('/lab');
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Lab');
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Tokenizer playground', 'RAG inspector', 'AEO/GEO page check']);
  expect(screen.getAllByText('live', { selector: '.demo-chip' })).toHaveLength(3);
  expect(screen.queryByText('Coming in this release.')).toBeNull();
});
it('counts the default text once the encoder loads', async () => {
  at('/lab');
  expect(screen.getByRole('textbox', { name: 'Text to tokenize' })).toHaveValue('I turn coffee into agents that run your Mondays.');
  expect(await screen.findByText(/^\d+ tokens · 48 characters · \d+\.\d characters per token$/)).toBeInTheDocument();
  expect(document.querySelectorAll('.lab-tok').length).toBeGreaterThan(5);
});
it('cuts long input at 2,000 characters and says so', async () => {
  at('/lab');
  await screen.findByText(/tokens · 48 characters/);
  fireEvent.change(screen.getByRole('textbox', { name: 'Text to tokenize' }), { target: { value: 'coffee '.repeat(360) } });
  expect(screen.getByText('Showing the first 2,000 characters.')).toBeInTheDocument();
  expect((screen.getByRole('textbox', { name: 'Text to tokenize' }) as HTMLTextAreaElement).value).toHaveLength(2000);
});
it('handles emoji and non-Latin scripts', async () => {
  at('/lab');
  await screen.findByText(/tokens · 48 characters/);
  fireEvent.change(screen.getByRole('textbox', { name: 'Text to tokenize' }), { target: { value: 'Hello 👋 નમસ્તે ไทย' } });
  expect(await screen.findByText(/^\d+ tokens · 18 characters/)).toBeInTheDocument();
});
it('prerenders the loading note, not tokens', () => {
  const { html } = renderToHtml('/lab');
  expect(html).toContain('Loading the o200k tokenizer…');
  expect(html).not.toContain('lab-tok"');
});

const inspector = async () => {
  at('/lab');
  const card = document.getElementById('rag-inspector')!;
  await within(card).findByRole('list', { name: 'Ranked passages' });
  return card;
};
it('ranks the default question\'s top passages', async () => {
  const card = await inspector();
  expect(within(card).getByRole('textbox', { name: 'Question' })).toHaveValue('Tell me about the RAG chatbots');
  expect(within(within(card).getByRole('list', { name: 'Ranked passages' })).getAllByRole('listitem')).toHaveLength(DEFAULTS.topK);
});
it('lists exactly one passage at top-k 1', async () => {
  const card = await inspector();
  fireEvent.change(within(card).getByRole('slider', { name: 'Top-k' }), { target: { value: '1' } });
  expect(within(within(card).getByRole('list', { name: 'Ranked passages' })).getAllByRole('listitem')).toHaveLength(1);
});
it('finds nothing at threshold 1', async () => {
  const card = await inspector();
  fireEvent.change(within(card).getByRole('slider', { name: 'Threshold' }), { target: { value: '1' } });
  expect(within(card).getByText("That's not in my notes.")).toBeInTheDocument();
  expect(within(card).getAllByText('below threshold').length).toBeGreaterThan(0);
});
it('shows what ran', async () => {
  const card = await inspector();
  expect(within(within(card).getByRole('list', { name: 'What ran' })).getAllByRole('listitem')[0].textContent).toMatch(/^BM25 over \d+ passages$/);
});
it('asks a suggestion when its chip is pressed', async () => {
  const card = await inspector();
  fireEvent.click(within(card).getByRole('button', { name: 'How do I hire you?' }));
  expect(within(card).getByRole('textbox', { name: 'Question' })).toHaveValue('How do I hire you?');
  expect(within(card).getByRole('region', { name: 'Inspector answer' })).toHaveTextContent('contact form');
});

it('checks pasted HTML and sums up the result', () => {
  at('/lab');
  const card = document.getElementById('page-check')!;
  expect(within(card).getByText("Paste the HTML. Browsers can't fetch other sites' pages, so URLs won't work.")).toBeInTheDocument();
  fireEvent.change(within(card).getByRole('textbox', { name: 'Page HTML' }), { target: { value: GOOD } });
  fireEvent.click(within(card).getByRole('button', { name: 'Check' }));
  expect(within(card).getByText('12 passed · 0 to improve · 0 to fix')).toBeInTheDocument();
  expect(within(within(card).getByRole('list', { name: 'Checks' })).getAllByRole('listitem')).toHaveLength(12);
});
it('checks this page only after the button is pressed', () => {
  at('/lab');
  const card = document.getElementById('page-check')!;
  expect(within(card).queryByRole('list', { name: 'Checks' })).toBeNull();
  fireEvent.click(within(card).getByRole('button', { name: "Use this page's HTML" }));
  expect((within(card).getByRole('textbox', { name: 'Page HTML' }) as HTMLTextAreaElement).value).toMatch(/^<html/);
  expect(within(card).getByRole('list', { name: 'Checks' })).toBeInTheDocument();
});
it('passes its own page check when prerendered', async () => {
  const { checkPage } = await import('@/lab/pageCheck');
  const { html, head } = renderToHtml('/lab');
  const checks = checkPage(`<!doctype html><html lang="en"><head>${head}</head><body><div id="root">${html}</div></body></html>`);
  expect(checks.filter((c) => c.status === 'fail').map((c) => `${c.id}: ${c.detail}`)).toEqual([]);
  expect(checks.find((c) => c.id === 'json-ld')!.detail).toContain('WebApplication');
});
