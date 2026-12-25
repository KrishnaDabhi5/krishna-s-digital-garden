import { it, expect, vi } from 'vitest';
import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { site } from '@/content/site';
import { render as renderToHtml } from '@/entry-server';

const flags = { v7_startTransition: true, v7_relativeSplatPath: true };
const at = (path: string) => render(<HelmetProvider><MemoryRouter initialEntries={[path]} future={flags}><App /></MemoryRouter></HelmetProvider>);

it('preselects the intent from ?intent= after load without a hydration warning', async () => {
  const container = document.createElement('div');
  container.innerHTML = renderToHtml('/contact').html;
  document.body.append(container);
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
  let root: Root | undefined;
  await act(async () => {
    root = hydrateRoot(container, <HelmetProvider><MemoryRouter initialEntries={['/contact?intent=project']} future={flags}><App /></MemoryRouter></HelmetProvider>);
  });
  expect(spy).not.toHaveBeenCalled();
  spy.mockRestore();
  expect(screen.getByRole('radio', { name: /Freelance project/ })).toBeChecked();
  expect(screen.getByLabelText('Timeline')).toBeInTheDocument();
  act(() => root?.unmount());
  container.remove();
});
it('always offers Copy email', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  at('/contact');
  fireEvent.click(screen.getByRole('button', { name: 'Copy email' }));
  expect(writeText).toHaveBeenCalledWith(site.email);
  await waitFor(() => expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument());
});
it('shows field errors on an empty submit', async () => {
  at('/contact');
  await userEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Please add your name.');
  expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true');
});
it('never shows a phone number', () => {
  const { container } = at('/contact');
  expect(container.textContent).not.toMatch(/\+91|\d{5}\s?\d{5}/);
});
it('does not promise the inbox when the form opens the email app', () => {
  at('/contact');
  expect(screen.queryByText(/straight to my inbox/)).toBeNull();
  expect(screen.getByText(/opens your email app/i)).toBeInTheDocument();
});
