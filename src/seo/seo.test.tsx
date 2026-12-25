// @vitest-environment node
import { it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import { Seo } from './Seo';
import { personJsonLd, blogPostingJsonLd } from './jsonld';
import { getPost } from '@/content/posts';

const head = (el: JSX.Element) => {
  const ctx: { helmet?: HelmetServerState } = {};
  renderToString(<HelmetProvider context={ctx}>{el}</HelmetProvider>);
  const h = ctx.helmet!;
  return h.title.toString() + h.meta.toString() + h.link.toString() + h.script.toString();
};
it('writes title, description, canonical and social tags', () => {
  const out = head(<Seo title="About" description="Desc." path="/about" />);
  expect(out).toContain('About · Krishna Dabhi</title>');
  expect(out).toContain('name="description" content="Desc."');
  expect(out).toContain('rel="canonical" href="https://krishnadabhi.vercel.app/about"');
  expect(out).toContain('property="og:image" content="https://krishnadabhi.vercel.app/images/portrait/portrait-864.jpg"');
});
it('uses the home title when no title is given, and can noindex', () => {
  expect(head(<Seo description="d" path="/" />)).toContain('Krishna Dabhi — AI engineer &amp; consultant for small businesses</title>');
  expect(head(<Seo title="x" description="d" path="/x" noindex />)).toContain('content="noindex"');
});
it('builds a Person without contact numbers or email', () => {
  const p = personJsonLd() as Record<string, unknown>;
  expect(p).toMatchObject({ '@type': 'Person', name: 'Krishna Dabhi', jobTitle: 'AI Engineer' });
  expect(p.sameAs).toEqual(expect.arrayContaining(['https://github.com/krishnadabhi5', 'https://www.linkedin.com/in/krishna-dabhi-b35259251/']));
  expect(JSON.stringify(p)).not.toMatch(/telephone|email|\+91/);
});
it('builds BlogPosting with an absolute URL', () => {
  const post = getPost('etl-pipeline-best-practices-lessons-from-building-real-pipelines')!;
  expect(blogPostingJsonLd(post)).toMatchObject({ '@type': 'BlogPosting', datePublished: '2026-05-20',
    url: 'https://krishnadabhi.vercel.app/writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines' });
});
