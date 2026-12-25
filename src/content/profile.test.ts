import { describe, it, expect } from 'vitest';
import { profile } from './profile';
import { site } from './site';
import { ProfileSchema } from './schema';

const PHONE = /\+91|\b\d{5}\s?\d{5}\b/;

describe('profile', () => {
  it('matches the schema', () => expect(() => ProfileSchema.parse(profile)).not.toThrow());
  it('uses the confirmed titles and dates', () => {
    const sb = profile.experience.find((e) => e.org === 'Sparkbeta Tech');
    expect(sb).toMatchObject({ role: 'Artificial Intelligence Engineer', start: '2026-01', end: '2026-12' });
    const fl = profile.experience.find((e) => e.role === 'Freelance AI & Data Engineer');
    expect(fl).toMatchObject({ start: '2025-06', end: null });
    expect(profile.education[0]).toMatchObject({ grade: 'CGPA 9.03/10', start: '2022', end: '2026' });
  });
  it('has four proof numbers, each with a source', () => {
    expect(profile.proof.map((p) => `${p.prefix ?? ''}${p.value}${p.suffix}`)).toEqual(['10+', '20–40 h', 'up to 60%', '95%+']);
    profile.proof.forEach((p) => expect(p.source).not.toBe(''));
    expect(profile.proof[3].href).toBe('/work/traffic-sign-detection');
  });
  it('never contains a phone number', () => expect(JSON.stringify({ profile, site })).not.toMatch(PHONE));
  it('uses the live origin and a mailbox address', () => {
    expect(site.url).toBe('https://krishnadabhi.vercel.app');
    expect(site.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
  });
});
