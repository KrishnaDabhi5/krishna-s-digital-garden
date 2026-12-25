import { it, expect } from 'vitest';
import index from '@/content/generated/ask-index.json';
import { FAQ } from '@/content/faq';
import { getPost, postHeadings } from '@/content/posts';
import { site } from '@/content/site';
import { knownPages } from '@/lib/closest';
import { buildPassages } from './passages';

const ABOUT_IDS = ['experience', 'skills-title', 'certs-title'];

it('links every passage to a real page or a heading that exists', () => {
  const pages = new Set(knownPages().map((p) => p.path));
  for (const p of buildPassages()) {
    const [pathAndQuery, hash] = p.href.split('#');
    const path = pathAndQuery.split('?')[0];
    expect(pages.has(path), `${p.id} → ${p.href}`).toBe(true);
    if (path.startsWith('/writing/') && hash) expect(postHeadings(getPost(path.slice(9))!.content).map((h) => h.id), p.id).toContain(hash);
    if (path === '/about' && hash) expect(ABOUT_IDS, p.id).toContain(hash);
  }
});
it('gives every FAQ sentence a source on the site', () =>
  FAQ.forEach((f) => f.a.forEach((s) => expect(s.source.href, f.id).toMatch(/^\//))));
it('never puts the email or a phone number in a passage', () => {
  const all = JSON.stringify(buildPassages());
  expect(all).not.toContain(site.email);
  expect(all).not.toMatch(/\+91|\d{5}\s?\d{5}/);
});
it('keeps ask-index.json in step with the content (run npm run ask-index)', () =>
  expect(index).toEqual({ version: 1, passages: buildPassages() }));
it('has one passage per full-project section', () =>
  expect(buildPassages().filter((p) => p.id.startsWith('project:propertyloop-fund-data-chatbot')).map((p) => p.id)).toEqual([
    'project:propertyloop-fund-data-chatbot',
    'project:propertyloop-fund-data-chatbot:problem',
    'project:propertyloop-fund-data-chatbot:built',
    'project:propertyloop-fund-data-chatbot:result',
  ]));
it('gives passages unique ids', () => {
  const ids = buildPassages().map((p) => p.id);
  expect(new Set(ids).size).toBe(ids.length);
});
it('never leaves an empty sentence in a passage', () =>
  buildPassages().forEach((p) => expect(p.text, p.id).not.toMatch(/\.\s+\./)));
it('ends each list item of a post as its own sentence', () => {
  const p = buildPassages().find((x) => x.id === 'post:yolov8-model-review-a-simple-and-practical-overview:why-yolov8-is-popular')!;
  expect(p.text).toContain('High accuracy. Real-time performance.');
});
it('labels an FAQ passage with its question', () =>
  FAQ.forEach((f) => expect(buildPassages().find((p) => p.id === `faq:${f.id}`)!.source).toBe(`FAQ · ${f.q}`)));
