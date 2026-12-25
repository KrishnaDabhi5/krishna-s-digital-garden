import { it, expect } from 'vitest';
import index from '@/content/generated/ask-index.json';
import type { AskIndex } from './types';
import { buildEngine, tokenize, DEFAULTS } from './engine';

const engine = buildEngine(index as AskIndex);

it('tokenizes to lowercase content words, dropping stopwords and plural s', () =>
  expect(tokenize('Are you open to Remote Jobs? RAG chatbots, e.g. n8n!')).toEqual(['open', 'remote', 'job', 'rag', 'chatbot', 'n8n']));
it('answers availability from the curated FAQ, citing Contact or About', () => {
  const a = engine.answer('Are you open to remote work?');
  expect(a).toMatchObject({ status: 'answered', via: 'faq' });
  expect(a.sentences[0].text).toMatch(/remote/i);
  expect(a.citations.every((c) => c.href.startsWith('/'))).toBe(true);
});
it('stitches a project answer from its own passages', () => {
  const a = engine.answer('traffic sign detection accuracy mAP');
  expect(a.status).toBe('answered');
  expect(a.citations.map((c) => c.href)).toContain('/work/traffic-sign-detection');
  expect(a.sentences.map((s) => s.text).join(' ')).toContain('95%');
});
it.each(['What is your favourite pizza topping?', 'asdf qwerty', '', '   '])('says "not in my notes" for %j', (q) => {
  const a = engine.answer(q);
  expect(a).toMatchObject({ status: 'not-found', via: null, sentences: [] });
  expect(a.trace.at(-1)).toBe('Below the threshold: not in my notes');
});
it('cites every sentence with a citation that exists', () => {
  const a = engine.answer('RAG chatbot real estate');
  expect(a.sentences.length).toBeGreaterThan(0);
  a.sentences.forEach((s) => expect(a.citations.some((c) => c.n === s.cite)).toBe(true));
});
it('only quotes sentences that are in its passages', () => {
  const a = engine.answer('n8n automation Airtable Telegram');
  expect(a.sentences.length).toBeGreaterThan(0);
  const all = (index as AskIndex).passages.map((p) => p.text).join(' ');
  a.sentences.forEach((s) => expect(all).toContain(s.text));
});
it('never quotes an FAQ question as an answer sentence', () => {
  const a = engine.answer('n8n automation Airtable Telegram');
  a.sentences.forEach((s) => expect(s.text).not.toMatch(/\?$/));
});
it('describes only what ran', () => {
  const t = engine.answer('PropertyLoop take-home').trace.join('\n');
  expect(t).toMatch(/^BM25 over \d+ passages/);
  expect(t).not.toMatch(/vector|embedding|384/i);
});
it('respects top-k', () => expect(engine.search('chatbot', 1)).toHaveLength(1));
it('keeps the threshold at 0.2 or above', () => expect(DEFAULTS.threshold).toBeGreaterThanOrEqual(0.2));
it('answers each suggested question', () =>
  ['What do you build?', 'Are you open to remote work?', 'Tell me about the RAG chatbots', 'How do I hire you?'].forEach((q) =>
    expect(engine.answer(q).status, q).toBe('answered')));
it('answers where Krishna is based from the FAQ, not from "content-based"', () => {
  const a = engine.answer('Where are you based?');
  expect(a.via).toBe('faq');
  expect(a.sentences.map((s) => s.text).join(' ')).toContain('Surat');
});
it('answers a skill question phrased with a filler verb', () => {
  const a = engine.answer('Have you worked with LangChain?');
  expect(a.status).toBe('answered');
  expect(a.sentences.map((s) => s.text).join(' ')).toContain('LangChain');
});
it('treats built and build as the same word', () => expect(tokenize('built build')).toEqual(['build', 'build']));
it('answers the four suggested questions from the curated FAQ', () =>
  ['What do you build?', 'Are you open to remote work?', 'Tell me about the RAG chatbots', 'How do I hire you?'].forEach((q) =>
    expect(engine.answer(q).via, q).toBe('faq')));
it('answers a question worded like an FAQ entry from that entry', () => {
  const a = engine.answer('what do you BUILD');
  expect(a.hits[0].passage.id).toBe('faq:who-are-you');
  expect(a.trace).toContain('Matched a curated question');
});
it('keeps a curated match to its real score, so the threshold still applies', () => {
  const a = engine.answer('Tell me about the RAG chatbots', { threshold: 1 });
  expect(a.status).toBe('not-found');
  expect(a.hits[0].norm).toBeLessThan(1);
});
