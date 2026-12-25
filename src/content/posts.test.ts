import { it, expect } from 'vitest';
import { posts, getPosts, getPost, legacyPostTarget } from './posts';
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
