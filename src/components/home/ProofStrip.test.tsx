import { it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProofStrip } from './ProofStrip';
it('shows the four résumé numbers with sources', () => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce') }));
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><ProofStrip /></MemoryRouter>);
  const strip = screen.getByRole('region', { name: 'Results' });
  ['10+', '20–40 h', 'up to 60%', '95%+'].forEach((v) => expect(strip.textContent!.replace(/\s+/g, ' ')).toContain(v));
  expect(within(strip).getAllByText('Source: résumé')).toHaveLength(4);
  expect(within(strip).getByRole('link', { name: /mAP on 43 traffic-sign classes/ })).toHaveAttribute('href', '/work/traffic-sign-detection');
});
it('links every source note to the résumé it comes from', async () => {
  const { site } = await import('@/content/site');
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><ProofStrip /></MemoryRouter>);
  const notes = within(screen.getByRole('region', { name: 'Results' })).getAllByRole('link', { name: 'Source: résumé' });
  expect(notes).toHaveLength(4);
  notes.forEach((note) => expect(note).toHaveAttribute('href', site.resumeUrl));
});
