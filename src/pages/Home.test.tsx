import { it, expect } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { getFeaturedProjects } from '@/content/projects';

const at = (path: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter></HelmetProvider>);
const section = (name: string) => screen.getByRole('heading', { level: 2, name }).closest('section')!;

it('leads with one h1 and the funnel sections in order', () => {
  at('/');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your team does work a machine should do.');
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
    'Every week, the same work eats your week.',
    'Four ways AI gives you time back.',
    'Start free. Pay only for what pays you back.',
    'Selected work',
    'Questions owners ask me first.',
    'Find out in 30 minutes what AI could take off your plate.',
  ]);
});
it('sends every audit button to the Calendly booking page in a new tab', () => {
  at('/');
  const audits = screen.getAllByRole('link', { name: /free AI audit/i });
  expect(audits.length).toBeGreaterThanOrEqual(3);
  for (const a of audits) {
    expect(a).toHaveAttribute('href', 'https://calendly.com/krishnadabhi59/30min');
    expect(a).toHaveAttribute('target', '_blank');
  }
});
it('turns the calculator sliders into a yearly cost', () => {
  at('/');
  const hours = screen.getByLabelText(/Hours your team spends/);
  const rate = screen.getByLabelText(/What an hour of their time costs/);
  fireEvent.change(hours, { target: { value: '10' } });
  fireEvent.change(rate, { target: { value: '40' } });
  expect(screen.getByText(/a year spent on work a machine could do/).parentElement ?? document.body).toHaveTextContent('$20,800');
});
it('labels the to-do list as an illustration', () => {
  at('/');
  expect(screen.getByRole('figure', { name: /Illustration/ })).toBeInTheDocument();
});
it('hides the testimonial section while there are no real quotes', () => {
  at('/');
  expect(screen.queryByRole('heading', { name: /What clients say/ })).toBeNull();
});
it('shows the featured projects in order, linked to their page or their place in the list', () => {
  at('/');
  const cards = within(section('Selected work')).getAllByRole('article');
  expect(cards.map((c) => within(c).getByRole('heading').textContent)).toEqual([
    'SEO, AEO & GEO for Strategic Layer',
    'Admin and user chatbots for Tajlandia.com',
    'Fund-data chatbot for PropertyLoop',
    'Traffic-sign detection with YOLOv8',
  ]);
  expect(getFeaturedProjects().slice(0, 4).map((p) => p.slug)).toEqual(['strategic-layer-ai-search', 'thai-real-estate-chatbots', 'propertyloop-fund-data-chatbot', 'traffic-sign-detection']);
  expect(within(cards[0]).getByRole('link')).toHaveAttribute('href', '/work/strategic-layer-ai-search');
  expect(within(cards[2]).getByRole('link')).toHaveAttribute('href', '/work/propertyloop-fund-data-chatbot');
  expect(within(section('Selected work')).getByRole('link', { name: /See all work/ })).toHaveAttribute('href', '/work');
});
it('says on the Home card that PropertyLoop was a take-home task', () => {
  at('/');
  const card = within(section('Selected work')).getByRole('heading', { level: 3, name: /PropertyLoop/ }).closest('article')!;
  expect(card).toHaveTextContent("Take-home task in PropertyLoop's hiring process");
});
