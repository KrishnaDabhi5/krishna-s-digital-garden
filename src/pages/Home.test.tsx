import { it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { getFeaturedProjects } from '@/content/projects';
import { getPosts } from '@/content/posts';

const at = (path: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter></HelmetProvider>);
const section = (name: string) => screen.getByRole('heading', { level: 2, name }).closest('section')!;

it('keeps one h1 and adds the four sections', () => {
  at('/');
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(
    ['Selected work', 'What I do', 'Latest writing', 'Hiring, or have a project?']);
});
it('shows the featured projects in order, linked to their page or their place in the list', () => {
  at('/');
  const cards = within(section('Selected work')).getAllByRole('article');
  expect(cards.map((c) => within(c).getByRole('heading').textContent)).toEqual([
    'SEO, AEO & GEO for Strategic Layer',
    'Admin and user chatbots for a Thai real-estate company',
    'Fund-data chatbot for PropertyLoop',
    'Traffic-sign detection with YOLOv8',
  ]);
  expect(getFeaturedProjects().slice(0, 4).map((p) => p.slug)).toEqual(['strategic-layer-ai-search', 'thai-real-estate-chatbots', 'propertyloop-fund-data-chatbot', 'traffic-sign-detection']);
  expect(within(cards[0]).getByRole('link')).toHaveAttribute('href', '/work/strategic-layer-ai-search');
  expect(within(cards[2]).getByRole('link')).toHaveAttribute('href', '/work/propertyloop-fund-data-chatbot');
  expect(within(section('Selected work')).getByRole('link', { name: /See all work/ })).toHaveAttribute('href', '/work');
});
it('links each service to the filtered Work page', () => {
  at('/');
  const tiles = within(section('What I do')).getAllByRole('link');
  expect(tiles.map((a) => a.getAttribute('href'))).toEqual([
    '/work?area=rag-chatbots', '/work?area=automation', '/work?area=search-visibility', '/work?area=llm-apps,vision-generative']);
  expect(within(section('What I do')).getByRole('link', { name: /AI features, ML and vision/ })).toHaveAttribute('href', '/work?area=llm-apps,vision-generative');
});
it('lists the three newest posts', () => {
  at('/');
  const titles = within(section('Latest writing')).getAllByRole('article').map((a) => within(a).getByRole('heading').textContent);
  expect(titles).toEqual(getPosts().slice(0, 3).map((p) => p.title));
});
it('ends with the two doors', () => {
  at('/');
  const hrefs = within(section('Hiring, or have a project?')).getAllByRole('link').map((a) => a.getAttribute('href'));
  expect(hrefs).toEqual(['/about#experience', '/contact?intent=project']);
});
it('says on the Home card that PropertyLoop was a take-home task', () => {
  at('/');
  const card = within(section('Selected work')).getByRole('heading', { level: 3, name: /PropertyLoop/ }).closest('article')!;
  expect(card).toHaveTextContent("Take-home task in PropertyLoop's hiring process");
});
