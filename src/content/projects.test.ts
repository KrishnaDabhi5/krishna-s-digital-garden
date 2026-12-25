import { describe, it, expect } from 'vitest';
import { projects, getProject, getFeaturedProjects, getProjectGroups, projectMeta } from './projects';

describe('projects', () => {
  it('has twelve projects with unique kebab-case slugs', () => {
    expect(projects).toHaveLength(12);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(12);
    projects.forEach((p) => expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/));
  });
  it('gives every metric a source', () => projects.flatMap((p) => p.metrics).forEach((m) => expect(m.source).not.toBe('')));
  it('keeps brief projects without a case study', () =>
    projects.filter((p) => p.status === 'brief').forEach((p) => expect(p.body).toBeUndefined()));
  it('has no placeholder text in full case studies', () =>
    projects.filter((p) => p.status === 'full').forEach((p) => expect(JSON.stringify(p)).not.toMatch(/\b(TODO|TBD|lorem|placeholder)\b/i)));
  it('uses the résumé numbers for traffic signs', () =>
    expect(getProject('traffic-sign-detection')!.metrics.map((m) => m.value)).toEqual(['95%+', '30+ FPS']));
  it('describes the review tool as a draft the customer posts', () => {
    const p = getProject('review-draft-assistant')!;
    expect(p.summary).toMatch(/draft/i);
    expect(p.summary).toMatch(/posts it themselves/i);
  });
  it('presents PropertyLoop as a take-home task with no public data, only the recorded demo', () => {
    const p = getProject('propertyloop-fund-data-chatbot')!;
    expect(p.kind).toBe('personal');
    expect(p.context).toMatch(/take-home/i);
    expect(p.links).toEqual({ video: 'https://www.loom.com/share/e0cd5792fa7e436e81d97af0f41d7814' });
  });
  it('features the four Home picks in order', () =>
    expect(getFeaturedProjects().map((p) => p.slug)).toEqual([
      'strategic-layer-ai-search', 'thai-real-estate-chatbots', 'propertyloop-fund-data-chatbot', 'traffic-sign-detection',
    ]));
  it('groups by kind in the agreed order', () =>
    expect(getProjectGroups().map((g) => g.label)).toEqual(['Client work', 'Sparkbeta Tech', 'College & personal']));
});

describe('projectMeta', () => {
  it.each([
    ['propertyloop-fund-data-chatbot', "Take-home task in PropertyLoop's hiring process, January 2026"],
    ['strategic-layer-ai-search', "Strategic Layer (Rick Winde's company) · Freelance, in a small team · Dec 2026"],
    ['thai-real-estate-chatbots', 'Tajlandia.com (a real-estate company in Thailand) · Artificial Intelligence Engineer, Sparkbeta Tech · 2026'],
    ['traffic-sign-detection', ''],
  ])('describes %s', (slug, line) => expect(projectMeta(getProject(slug)!)).toBe(line));
});
