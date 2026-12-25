import { it, expect } from 'vitest';
import { encode, decode } from 'gpt-tokenizer/encoding/o200k_base';
import { HERO, bandOf } from './hero';
import tokens from './generated/headline-tokens.json';
it('maps temperature to bands at 0.3 / 0.7 / 1.0', () =>
  expect([0, 0.29, 0.3, 0.69, 0.7, 0.99, 1.0, 1.3].map(bandOf)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]));
it('has generated tokens that are in sync with the copy', () =>
  HERO.bands.forEach((b, i) => {
    const t = tokens.bands[i];
    expect(t.text).toBe(b.text);
    expect(t.tokens.map((x) => x.text).join('')).toBe(b.text);
    expect(t.tokens.flatMap((x) => x.ids)).toEqual(encode(b.text));
    expect(decode(t.tokens.flatMap((x) => x.ids))).toBe(b.text);
  }));
it('italicises exactly the chosen words', () =>
  HERO.bands.forEach((b, i) =>
    expect(tokens.bands[i].tokens.filter((x) => x.italic).map((x) => x.text.trim()).join('')).toBe(b.italic.join(''))));
