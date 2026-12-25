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
it('gives the six documented projects a diagram', () =>
  expect(projects.filter((p) => p.diagram).map((p) => p.slug).sort()).toEqual(
    ['dsa-instructor-chatbot', 'job-hunt-automation', 'music-recommender', 'propertyloop-fund-data-chatbot', 'review-draft-assistant', 'traffic-sign-detection']));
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
  expect(screen.getByRole('link', { name: /Next project/ })).toHaveAttribute('href', '/work/propertyloop-fund-data-chatbot');
});
it('puts no second <title> in a case study page body (the build allows one per page)', () => {
  expect(renderToHtml('/work/propertyloop-fund-data-chatbot').html).not.toMatch(/<title[\s>]/);
});
