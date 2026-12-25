import { it, expect } from 'vitest';
import vercel from '../../vercel.json';
import { getLocalPosts, getPosts, legacyPostTarget } from '@/content/posts';
import { legacyRedirects, STATIC_REDIRECTS, unescapeSource } from './redirects';

it('vercel.json carries every redirect', () => expect(vercel.redirects).toEqual([...STATIC_REDIRECTS, ...legacyRedirects()]));

it.each(getPosts().map((p) => p.id))('301s the old link to "%s" in every spelling a link might use', (id) => {
  const target = legacyPostTarget(id)!;
  const destination = target.kind === 'local' ? `/writing/${target.slug}` : target.url;
  for (const spelled of [id, encodeURI(id), encodeURIComponent(id)]) {
    const redirect = legacyRedirects().find((r) => unescapeSource(r.source) === `/posts/${spelled}`);
    expect(redirect, spelled).toMatchObject({ destination, statusCode: 301 });
  }
});

it('escapes pattern characters so Vercel reads each old id literally', () =>
  legacyRedirects().forEach((r) => expect(r.source.replace(/\\./g, '')).not.toMatch(/[:*?+(){}]/)));

// bun.lockb from the old template is still in the repo; Vercel must install from package-lock.json.
it('installs with npm from the lockfile on Vercel', () => expect(vercel.installCommand).toBe('npm ci'));
it('sends the freelance post\'s old address to its renamed page', () => {
  const old = '/writing/my-freelance-journey-what-three-years-of-working-with-international-clients-taught-me';
  const r = [...STATIC_REDIRECTS, ...legacyRedirects()].find((x) => unescapeSource(x.source) === old);
  expect(r?.destination).toBe('/writing/my-freelance-journey-what-working-with-international-clients-taught-me');
  expect(getLocalPosts().some((p) => p.slug === 'my-freelance-journey-what-working-with-international-clients-taught-me')).toBe(true);
});
