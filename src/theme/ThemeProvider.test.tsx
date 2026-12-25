import { it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from './ThemeProvider';
import { ThemeToggle } from '@/components/site/ThemeToggle';
const setup = (reduce: boolean) => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce') }));
  const vt = vi.fn((cb: () => void) => { cb(); return { ready: Promise.resolve(), finished: Promise.resolve() }; });
  Object.assign(document, { startViewTransition: vt });
  render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
  return vt;
};
it('flips to night, saves it and sets color-scheme', async () => {
  setup(false);
  await userEvent.click(screen.getByRole('button', { name: 'Switch between day and night mode' }));
  expect(document.documentElement.classList.contains('dark')).toBe(true);
  expect(localStorage.getItem('theme')).toBe('dark');
  expect(document.documentElement.style.colorScheme).toBe('dark');
});
it('uses a circular view transition when motion is allowed', async () => {
  const vt = setup(false);
  await userEvent.click(screen.getByRole('button'));
  expect(vt).toHaveBeenCalledTimes(1);
});
it('swaps instantly with reduced motion', async () => {
  const vt = setup(true);
  await userEvent.click(screen.getByRole('button'));
  expect(vt).not.toHaveBeenCalled();
  expect(document.documentElement.classList.contains('dark')).toBe(true);
});
