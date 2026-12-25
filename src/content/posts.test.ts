import { it, expect } from 'vitest';
import { posts, getPosts, getPost, legacyPostTarget, postDescription, type SitePost } from './posts';
import { slugify } from '@/lib/slug';
it('gives every post a unique slug', () => expect(new Set(getPosts().map((p) => p.slug)).size).toBe(posts.length));
it('lists newest first', () => { const d = getPosts().map((p) => p.date); expect([...d].sort().reverse()).toEqual(d); });
it('serves only local posts by slug', () => {
  expect(getPost('etl-pipeline-best-practices-lessons-from-building-real-pipelines')?.isExternal).toBe(false);
  expect(getPost(slugify('Let’s talk about NLP'))).toBeUndefined();
});
it('maps every old id to its new home', () => posts.forEach((p) =>
  expect(legacyPostTarget(p.id)).toEqual(p.externalUrl ? { kind: 'external', url: p.externalUrl } : { kind: 'local', slug: slugify(p.title) })));
it('rejects unknown ids', () => expect(legacyPostTarget('nope')).toBeNull());
const fake = (over: Partial<SitePost>): SitePost =>
  ({ id: 'x', title: 'x', date: '2026-01-01', tags: [], content: '', slug: 'x', isExternal: false, ...over });
it('describes a post by its excerpt when it has one', () =>
  expect(postDescription(fake({ excerpt: 'A short summary.', content: '# Other' }))).toBe('A short summary.'));
it('falls back to the opening text without markdown', () =>
  expect(postDescription(fake({ content: '# Title\n\nSome **bold** text, a [link](https://x.y) and `code`.' })))
    .toBe('Title Some bold text, a link and code.'));
it('cuts long openings at a word, under 156 characters', () => {
  const d = postDescription(fake({ content: 'word '.repeat(60) }));
  expect(d.length).toBeLessThanOrEqual(156);
  expect(d.endsWith('word…')).toBe(true);
});
