import { it, expect } from 'vitest';
import { buildSitemap, buildRobots, buildLlmsTxt, buildRss, buildSpaHead } from './feeds';
import { getLocalPosts } from '@/content/posts';

it('lists absolute URLs in the sitemap', () => {
  const xml = buildSitemap(['/', '/about'], '2026-12-25');
  expect(xml).toContain('<loc>https://krishnadabhi.vercel.app/</loc>');
  expect(xml).toContain('<loc>https://krishnadabhi.vercel.app/about</loc>');
  expect(xml).toContain('<lastmod>2026-12-25</lastmod>');
});
it('allows every crawler and points to the sitemap', () =>
  expect(buildRobots()).toBe('User-agent: *\nAllow: /\n\nSitemap: https://krishnadabhi.vercel.app/sitemap.xml\n'));
it('summarises Krishna for AI crawlers', () => {
  const txt = buildLlmsTxt();
  expect(txt.startsWith('# Krishna Dabhi\n')).toBe(true);
  ['/work', '/about', '/contact', '/writing'].forEach((p) => expect(txt).toContain(`https://krishnadabhi.vercel.app${p}`));
  expect(txt).toContain('Fund-data chatbot for PropertyLoop');
  expect(txt).not.toMatch(/\+91|@/);
});
it('publishes every local post in RSS, escaped', () => {
  const rss = buildRss();
  expect(rss.match(/<item>/g)).toHaveLength(getLocalPosts().length);
  expect(rss).toContain('<link>https://krishnadabhi.vercel.app/writing/');
  expect(rss).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;|#)/);
});

it('gives the old-link fallback page a head that cannot pass for Home', () => {
  const head = buildSpaHead();
  expect(head).toContain('<meta name="robots" content="noindex" data-rh="true">');
  expect(head).toContain('<noscript><meta http-equiv="refresh" content="0; url=/writing"></noscript>');
  expect(head).not.toMatch(/rel="canonical"|ld\+json|og:url/);
});
