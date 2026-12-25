import { it, expect } from 'vitest';
import { encode } from 'gpt-tokenizer/encoding/o200k_base';
import { loadTokenizer, pieces, MAX_CHARS } from './tokenize';

const MIXED = 'Hello world 👋 નમસ્તે ไทย';

it('gives the real o200k ids, one piece per id', async () => {
  const tok = await loadTokenizer();
  const ids = tok.encode(MIXED);
  expect(ids).toEqual(encode(MIXED));
  const ps = pieces(ids, tok.decode);
  expect(ps.map((p) => p.id)).toEqual(ids);
  ps.forEach((p) => expect(typeof p.text).toBe('string'));
  expect(ps.map((p) => p.text).join('')).not.toContain('undefined');
});
it('shows a byte piece that is not text on its own as �', async () => {
  const tok = await loadTokenizer();
  const ps = pieces(tok.encode(MIXED), tok.decode);
  ps.filter((p) => p.text.includes('\uFFFD')).forEach((p) => expect(p.text).toBe('�'));
});
it('marks where words start', async () => {
  const tok = await loadTokenizer();
  const ps = pieces(tok.encode('I turn coffee into agents'), tok.decode);
  expect(ps[0].startsWord).toBe(true);
  expect(ps.filter((p) => p.startsWord)).toHaveLength(5);
});
it('loads the encoder once', async () => expect(await loadTokenizer()).toBe(await loadTokenizer()));
it('caps input at 2,000 characters', () => expect(MAX_CHARS).toBe(2000));
