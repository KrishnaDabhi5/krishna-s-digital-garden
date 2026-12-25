import { it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';

vi.mock('@/ask/loadEngine', () => ({ loadEngine: () => Promise.reject(new Error('offline')) }));

it('shows an error instead of a spinner when the notes fail to load', async () => {
  render(<HelmetProvider><MemoryRouter initialEntries={['/']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter></HelmetProvider>);
  await userEvent.click(within(screen.getByRole('banner')).getByRole('button', { name: 'Ask Krishna' }));
  const dialog = await screen.findByRole('dialog', { name: 'Ask Krishna' });
  expect(await within(dialog).findByText("Couldn't load my notes.")).toBeInTheDocument();
  expect(within(dialog).getByRole('link', { name: 'Ask me directly →' })).toHaveAttribute('href', '/contact');
  expect(within(dialog).queryByText('Loading my notes…')).not.toBeInTheDocument();
});
