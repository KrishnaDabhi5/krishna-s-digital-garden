import { it, expect } from 'vitest';
import { checkPage, CHECK_IDS } from './pageCheck';
import { GOOD, words } from './pageCheck.fixture';

const by = (html: string) => Object.fromEntries(checkPage(html).map((c) => [c.id, c]));

it('passes a page that does everything right', () => {
  const checks = checkPage(GOOD);
  expect(checks.map((c) => c.id)).toEqual(CHECK_IDS);
  checks.forEach((c) => expect(c.status, `${c.id}: ${c.detail}`).toBe('pass'));
  expect(by(GOOD)['json-ld'].detail).toContain('Person');
});
it('fails an empty box without throwing', () => {
  const checks = checkPage('');
  expect(checks).toHaveLength(12);
  const c = by('');
  for (const id of ['title', 'h1', 'canonical', 'json-ld']) expect(c[id].status, id).toBe('fail');
  checks.forEach((x) => expect(x.detail.length, x.id).toBeGreaterThan(0));
});
it('copes with plain text', () => expect(() => checkPage('just text')).not.toThrow());
it('names a JSON-LD block that does not parse', () => {
  const c = by(GOOD.replace('</head>', '<script type="application/ld+json">{bad json</script></head>'))['json-ld'];
  expect(c.status).toBe('fail');
  expect(c.detail).toMatch(/doesn't parse/);
  expect(c.detail).toMatch(/block 3/);
});
it('names the first skipped heading level', () => {
  const c = by(GOOD.replace('<h3>Detail</h3>', '<h4>Detail</h4>')).headings;
  expect(c.status).toBe('warn');
  expect(c.detail).toContain('h2 → h4');
});
it('warns on noindex, a missing lang and missing Open Graph tags', () => {
  const c = by(GOOD.replace('<html lang="en">', '<html>').replace('<meta property="og:image" content="https://example.com/og.png">', '').replace('</head>', '<meta name="robots" content="noindex, follow"></head>'));
  expect(c.robots).toMatchObject({ status: 'warn', detail: 'This page asks not to be indexed.' });
  expect(c.lang.status).toBe('warn');
  expect(c['open-graph']).toMatchObject({ status: 'warn' });
  expect(c['open-graph'].detail).toContain('og:image');
});
it('counts images missing alt text', () => {
  const c = by(GOOD.replace('<img src="a.png" alt="A chart">', '<img src="a.png"><img src="b.png" alt=""><img src="c.png" alt="ok">')).alt;
  expect(c.status).toBe('fail');
  expect(c.detail).toMatch(/2 of 3/);
});
it('rejects a relative canonical and warns on thin content and a long title', () => {
  const c = by(GOOD.replace('https://example.com/"', '/about"').replace(words(320), words(40)).replace('Krishna Dabhi — AI Engineer', 'x'.repeat(70)));
  expect(c.canonical.status).toBe('fail');
  expect(c.content).toMatchObject({ status: 'warn' });
  expect(c.content.detail).toMatch(/4\d words/);
  expect(c.title.status).toBe('warn');
});
it('handles 1 MB of HTML quickly', () => {
  const big = `<html><body>${'<p>lorem ipsum dolor sit amet</p>'.repeat(32000)}</body></html>`;
  expect(big.length).toBeGreaterThan(1_000_000);
  expect(() => checkPage(big)).not.toThrow();
  // Time the checks, not jsdom's parser (a browser parses 1 MB in a few milliseconds).
  const doc = new DOMParser().parseFromString(big, 'text/html');
  checkPage(big, () => doc); // warm up: the first pass pays for JIT compilation
  const t = performance.now();
  expect(checkPage(big, () => doc).find((c) => c.id === 'content')!.detail).toBe('160000 words.');
  expect(performance.now() - t).toBeLessThan(1000);
}, 20_000); // jsdom alone takes seconds to parse 1 MB when the machine is busy
it('does not count script or style text as words', () => {
  const c = by(`<html><body><main><h1>x</h1><script>${words(400)}</script><style>${words(400)}</style><p>${words(20)}</p></main></body></html>`).content;
  expect(c.detail).toMatch(/^21 words/);
});
