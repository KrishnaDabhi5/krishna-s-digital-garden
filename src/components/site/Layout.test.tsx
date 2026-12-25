import { it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import App from '@/App';

const Remote = () => {
  const navigate = useNavigate();
  return (
    <>
      <button onClick={() => navigate(-1)}>test-back</button>
      <button onClick={() => navigate('/about#100%')}>test-bad-hash</button>
    </>
  );
};
const at = (path: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /><Remote /></MemoryRouter></HelmetProvider>);
const openWork = () => userEvent.click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Work' }));

let scrollTo: ReturnType<typeof vi.spyOn>;
beforeEach(() => { scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {}); });

it('leaves the reader where they are when the page first loads', () => {
  at('/writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines');
  expect(scrollTo).not.toHaveBeenCalled();
});
it('starts a newly opened page at the top, without gliding', async () => {
  at('/');
  await openWork();
  expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' });
});
it('leaves Back to the browser instead of jumping to the top', async () => {
  at('/');
  await openWork();
  scrollTo.mockClear();
  await userEvent.click(screen.getByRole('button', { name: 'test-back' }));
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your team does work a machine should do.');
  expect(scrollTo).not.toHaveBeenCalled();
});
it('survives a malformed #hash', async () => {
  at('/');
  await userEvent.click(screen.getByRole('button', { name: 'test-bad-hash' }));
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('About');
});
it('fades a newly opened page in, but not the first one', async () => {
  const { container } = at('/');
  expect(container.querySelector('.page-enter')).toBeNull();
  await openWork();
  expect(container.querySelector('.page-enter')).not.toBeNull();
});
it('keeps the scroll position when only the query string changes', async () => {
  at('/work');
  await userEvent.click(within(screen.getByRole('group', { name: 'Filter by area' })).getByRole('button', { name: 'Automation' }));
  expect(scrollTo).not.toHaveBeenCalled();
});
it('does not fade the page when only the query string changes (a filter press)', async () => {
  const { container } = at('/work');
  await userEvent.click(within(screen.getByRole('group', { name: 'Filter by area' })).getByRole('button', { name: 'Automation' }));
  expect(container.querySelector('.page-enter')).toBeNull();
});
it('still opens a new page at the top after filtering on /work', async () => {
  at('/work?area=automation');
  scrollTo.mockClear();
  await openWork();
  expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' });
});
