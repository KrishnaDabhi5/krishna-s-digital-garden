import { it, expect } from 'vitest';
import { TESTIMONIALS, yearlyCost } from './offer';

it('multiplies weekly hours by the hourly cost over 52 weeks', () => {
  expect(yearlyCost(15, 25)).toBe(19500);
  expect(yearlyCost(2.5, 10)).toBe(1300);
});
it('never returns a negative cost', () => expect(yearlyCost(-3, 25)).toBe(0));
it('ships no testimonials until real ones exist', () => expect(TESTIMONIALS).toEqual([]));
