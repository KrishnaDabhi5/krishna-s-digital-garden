import { it, expect, vi } from 'vitest';
import fs from 'node:fs';
const script = fs.readFileSync('index.html', 'utf8').match(/<script id="theme-init">([\s\S]*?)<\/script>/)![1];
function run(stored: string | null, prefersDark: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: prefersDark && q.includes('dark') }));
  if (stored) localStorage.setItem('theme', stored);
  new Function(script)();
  return document.documentElement;
}
it('honours a stored night choice', () => expect(run('dark', false).classList.contains('dark')).toBe(true));
it('honours a stored day choice over the system', () => expect(run('light', true).classList.contains('dark')).toBe(false));
it('follows the system when nothing is stored', () => expect(run(null, true).classList.contains('dark')).toBe(true));
it('marks JavaScript as available and sets color-scheme', () => {
  const el = run(null, false);
  expect(el.classList.contains('js')).toBe(true);
  expect(el.style.colorScheme).toBe('light');
});
