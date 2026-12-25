import { it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { profile } from '@/content/profile';

const at = (path: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter></HelmetProvider>);

it('explains each box when focused', () => {
  at('/about');
  expect(screen.getByRole('button', { name: 'krishna: Krishna Dabhi · AI engineer · Surat, India (IST)' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'gold_chain: Confidence 0.91. A style choice, not a skill.' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'laptop: Where the chatbots and automations get built.' })).toBeInTheDocument();
});
it('offers the hiring box', () => {
  at('/about');
  const box = screen.getByRole('heading', { level: 2, name: 'Hiring?' }).closest('section')!;
  expect(within(box).getByRole('link', { name: 'Talk about a role' })).toHaveAttribute('href', '/contact?intent=role');
  expect(within(box).getAllByRole('listitem').map((li) => li.textContent)).toEqual(profile.availability.open);
});
it('keeps one h1 named About', () => {
  at('/about');
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 1, name: 'About' })).toBeInTheDocument();
});
it('keeps the hero portrait decorative and high priority', () => {
  const { container } = at('/');
  expect(container.querySelector('.det-boxes')).toHaveAttribute('aria-hidden', 'true');
  expect(container.querySelector('.portrait img')).toHaveAttribute('fetchpriority', 'high');
});
