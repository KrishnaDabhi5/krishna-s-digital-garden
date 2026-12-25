import { it, expect } from 'vitest';
import { loadEngine } from './loadEngine';

it('loads the engine once and reuses it', async () => {
  const a = await loadEngine();
  expect(a.size).toBeGreaterThan(50);
  expect(await loadEngine()).toBe(a);
});
