import { it, expect } from 'vitest';
import { posts, getPosts, getPost, getLocalPosts, legacyPostTarget, postDescription, type SitePost } from './posts';
import { encode } from 'gpt-tokenizer/encoding/o200k_base';
import stats from './generated/post-stats.json';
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
  ({ id: 'x', title: 'x', date: '2026-01-01', tags: [], content: '', slug: 'x', isExternal: false, readingMinutes: 1, tokens: 0, ...over });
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

const OLD_LOCAL_IDS = [
  'ETL Pipeline Best Practices: Lessons From Building Real Pipelines',
  'My Freelance Journey: What Three Years of Working With International Clients Taught Me',
  'Python for Data Engineers: The Only Guide You Actually Need',
  'Power BI in 2026: Why It Is Still the Best Tool for Business Dashboards',
  'Data Engineering in 2026: What Nobody Told Me When I Started',
  'Building ML Models from Scratch',
  'AI in Real Life: How Artificial Intelligence Is Solving Everyday Problems',
  'YOLOv8 Model Review: A Simple and Practical Overview',
];
// Renamed in Dec 2026 (the title said "Three Years"); its old id still lands on it.
const RENAMED: Record<string, string> = {
  'My Freelance Journey: What Three Years of Working With International Clients Taught Me':
    'my-freelance-journey-what-working-with-international-clients-taught-me',
};
it('keeps every old post id working after the move to Markdown', () =>
  OLD_LOCAL_IDS.forEach((id) => expect(legacyPostTarget(id)).toEqual({ kind: 'local', slug: RENAMED[id] ?? slugify(id) })));
it('gives every local post real headings and no repeated title', () =>
  getLocalPosts().forEach((p) => {
    expect(p.content, p.slug).toMatch(/^## \S/m);
    expect(p.content.trimStart().startsWith(p.title), p.slug).toBe(false);
  }));
it('has token and word counts in sync with the Markdown', () =>
  getLocalPosts().forEach((p) => {
    const s = (stats.posts as Record<string, { tokens: number; words: number }>)[p.slug];
    expect(s.tokens, p.slug).toBe(encode(p.content).length);
    expect(p.tokens).toBe(s.tokens);
    expect(p.readingMinutes).toBe(Math.max(1, Math.ceil(s.words / 220)));
  }));
