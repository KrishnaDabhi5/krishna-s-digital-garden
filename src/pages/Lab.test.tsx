import { it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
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
