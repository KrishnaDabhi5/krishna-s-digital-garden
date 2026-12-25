import { it, expect, vi } from 'vitest';
import { buildMailto, intentFromSearch, submitContact, validateContact, type ContactValues } from './contact';

const base: ContactValues = { name: 'Ada', email: 'ada@example.com', company: '', message: 'Hello', website: '' };

it('reads the intent from the URL', () => {
  expect(intentFromSearch('?intent=project')).toBe('project');
  expect(intentFromSearch('?intent=x')).toBeNull();
  expect(intentFromSearch('')).toBeNull();
});
it('asks project questions only for projects, and role questions only for roles', () => {
  expect(validateContact('project', base)).toMatchObject({ what: 'Please say what it should do.', timeline: 'Please pick a timeline.' });
  expect(validateContact('role', base)).toMatchObject({ roleTitle: 'Please add the role title.' });
  expect(validateContact('other', base)).toEqual({});
});
it('checks the basics', () => {
  expect(validateContact('other', { ...base, name: ' ', email: '', message: '' })).toEqual({
    name: 'Please add your name.', email: 'Please add an email I can reply to.', message: 'Please add a short message.' });
  expect(validateContact('other', { ...base, email: 'ada@' })).toEqual({ email: "That email doesn't look right." });
  expect(validateContact('contract', { ...base, roleTitle: 'ML engineer', jobUrl: 'not a link' })).toEqual({ jobUrl: "That link doesn't look right." });
});
it('builds a mailto with the intent and every filled field', () => {
  const url = buildMailto('project', { ...base, what: 'A RAG bot', timeline: 'Within a month' }, 'me@example.com');
  expect(url.startsWith('mailto:me@example.com?subject=')).toBe(true);
  const text = decodeURIComponent(url);
  expect(text).toContain('Freelance project — Ada');
  expect(text).toContain('Timeline: Within a month');
  expect(text).not.toContain('Company:');
  expect(text.trimEnd().endsWith('Hello')).toBe(true);
});
it('sends nothing when the trap is filled', async () => {
  const fetchImpl = vi.fn();
  expect(await submitContact('other', { ...base, website: 'spam.biz' }, { endpoint: 'https://x', key: 'k' }, fetchImpl)).toBe('spam');
  expect(fetchImpl).not.toHaveBeenCalled();
});
it('falls back to mailto without a form key', async () => {
  const fetchImpl = vi.fn();
  expect(await submitContact('other', base, {}, fetchImpl)).toBe('mailto');
  expect(fetchImpl).not.toHaveBeenCalled();
});
it('posts to the form service when configured', async () => {
  const fetchImpl = vi.fn().mockResolvedValue({ ok: true });
  expect(await submitContact('other', base, { endpoint: 'https://api.example/submit', key: 'k' }, fetchImpl)).toBe('sent');
  const [url, init] = fetchImpl.mock.calls[0];
  expect(url).toBe('https://api.example/submit');
  expect(JSON.parse(init.body)).toMatchObject({ access_key: 'k', email: 'ada@example.com', intent: 'other' });
  expect(JSON.parse(init.body)).not.toHaveProperty('website');
});
it('reports a failed send', async () => {
  expect(await submitContact('other', base, { endpoint: 'https://x', key: 'k' }, vi.fn().mockResolvedValue({ ok: false }))).toBe('error');
  expect(await submitContact('other', base, { endpoint: 'https://x', key: 'k' }, vi.fn().mockRejectedValue(new Error('offline')))).toBe('error');
});
