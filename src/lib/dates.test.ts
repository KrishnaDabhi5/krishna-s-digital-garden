import { it, expect } from 'vitest';
import { formatDate, formatMonth, formatRange } from './dates';
it('formats a year-month without locale surprises', () => {
  expect(formatMonth('2025-06')).toBe('Jun 2025');
  expect(formatMonth('2026-12')).toBe('Dec 2026');
});
it('formats a range, open or closed', () => {
  expect(formatRange('2025-06', null)).toBe('Jun 2025 – present');
  expect(formatRange('2026-01', '2026-12')).toBe('Jan 2026 – Dec 2026');
});
it('formats a full date the same on server and browser', () => {
  expect(formatDate('2026-05-20')).toBe('20 May 2026');
  expect(formatDate('2025-12-03')).toBe('3 Dec 2025');
});
