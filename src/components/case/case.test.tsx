import { it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { render as renderToHtml } from '@/entry-server';
import { DiagramSchema } from '@/content/schema';
import { getProject, projects } from '@/content/projects';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { splitMetric } from './MetricCount';

const at = (path: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter></HelmetProvider>);

it('rejects an edge to a missing node, and two nodes in one cell', () => {
  expect(DiagramSchema.safeParse({ nodes: [{ id: 'a', label: 'A', col: 0, row: 0 }], edges: [{ from: 'a', to: 'b' }] }).success).toBe(false);
  expect(DiagramSchema.safeParse({ nodes: [{ id: 'a', label: 'A', col: 0, row: 0 }, { id: 'b', label: 'B', col: 0, row: 0 }], edges: [] }).success).toBe(false);
});
it('gives the eight documented projects a diagram', () =>
  expect(projects.filter((p) => p.diagram).map((p) => p.slug).sort()).toEqual(
    ['dsa-instructor-chatbot', 'job-hunt-automation', 'music-recommender', 'propertyloop-fund-data-chatbot', 'review-draft-assistant', 'strategic-layer-ai-search', 'thai-real-estate-chatbots', 'traffic-sign-detection']));
it('draws one path per edge and lists them for screen readers', () => {
  const p = getProject('traffic-sign-detection')!;
  const { container } = render(<ArchitectureDiagram diagram={p.diagram!} />);
  expect(container.querySelectorAll('path.edge')).toHaveLength(2);
  const items = within(screen.getByRole('list')).getAllByRole('listitem').map((li) => li.textContent);
  expect(items).toEqual([
    'GTSRB: ~50,000 images, 43 classes → YOLOv8 with transfer learning',
    'YOLOv8 with transfer learning → Real-time detection, 30+ FPS',
  ]);
  expect(screen.getByRole('img', { name: 'How it fits together' })).toBeInTheDocument();
});
it('splits metrics into a countable number', () => {
  expect(splitMetric('~90%')).toEqual({ prefix: '~', number: 90, suffix: '%' });
  expect(splitMetric('30+ FPS')).toEqual({ prefix: '', number: 30, suffix: '+ FPS' });
  expect(splitMetric('10,000+')).toEqual({ prefix: '', number: 10000, suffix: '+' });
  expect(splitMetric('Live')).toBeNull();
});
it('puts the final metric values and every step in the prerendered HTML', () => {
  const { html } = renderToHtml('/work/job-hunt-automation');
  expect(html).toContain('~90%');
  expect(html).toContain('500+');
  expect(html).toContain('Airtable for storage');
});
it('links to the next full project and wraps around', () => {
  at('/work/job-hunt-automation');
  expect(screen.getByRole('link', { name: /Next project/ })).toHaveAttribute('href', '/work/strategic-layer-ai-search');
});
it('puts no second <title> in a case study page body (the build allows one per page)', () => {
  expect(renderToHtml('/work/propertyloop-fund-data-chatbot').html).not.toMatch(/<title[\s>]/);
});
it('links the PropertyLoop demo as a video, not a live demo', () => {
  render(<HelmetProvider><MemoryRouter initialEntries={['/work/propertyloop-fund-data-chatbot']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter></HelmetProvider>);
  expect(screen.getByRole('link', { name: /Watch the demo video/ })).toHaveAttribute('href', 'https://www.loom.com/share/e0cd5792fa7e436e81d97af0f41d7814');
  expect(screen.queryByRole('link', { name: /Try the demo/ })).toBeNull();
});
it('links no demo a visitor cannot open (a private Drive file, the n8n editor, the retired Railway app)', () => {
  for (const p of projects) {
    for (const url of Object.values(p.links)) {
      expect(url, p.slug).not.toMatch(/drive\.google\.com|\.n8n\.cloud\/workflow|review-generator-production-e204\.up\.railway\.app/);
    }
  }
});
it('tells the Strategic Layer and Thai chatbot stories as full case studies', () => {
  for (const slug of ['strategic-layer-ai-search', 'thai-real-estate-chatbots']) {
    const p = getProject(slug)!;
    expect(p.status, slug).toBe('full');
    expect(p.body, slug).toBeDefined();
    expect(p.diagram, slug).toBeDefined();
  }
  const sl = renderToHtml('/work/strategic-layer-ai-search').html;
  expect(sl).toContain('llms.txt');
  expect(sl).toContain('small team');
  const thai = renderToHtml('/work/thai-real-estate-chatbots').html;
  expect(thai).toContain('English, Polish and Thai');
  expect(thai).toContain('helped test');
});
it('names Tajlandia.com, as Krishna agreed, and links its site', () => {
  const p = getProject('thai-real-estate-chatbots')!;
  expect(p.client).toMatchObject({ name: 'Tajlandia.com', url: 'https://tajlandia.com', shown: true });
  expect(renderToHtml('/work/thai-real-estate-chatbots').html).toContain('Tajlandia.com');
});
