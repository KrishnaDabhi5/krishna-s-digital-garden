import { it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Hero } from './Hero';
const setup = () => render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Hero /></MemoryRouter>);
it('shows the eyebrow and the default headline as one readable sentence', () => {
  setup();
  expect(screen.getByText('Open to remote roles · freelance · contract — Surat, India (IST)')).toBeInTheDocument();
  const h1 = screen.getByRole('heading', { level: 1 });
  expect(h1).toHaveAccessibleName('I build AI that does the boring work.');
  expect(h1.querySelectorAll('.tok[aria-hidden="true"]').length).toBeGreaterThan(5);
});
it('rewrites the headline when the temperature crosses 0.7', () => {
  setup();
  const slider = screen.getByRole('slider', { name: 'Temperature: how playful the headline is' });
  expect(slider).toHaveAttribute('max', '1.3');
  fireEvent.change(slider, { target: { value: '0.8' } });
  expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName("Agents that read the PDFs, so your team doesn't.");
  expect(screen.getByText('0.80')).toBeInTheDocument();
});
it('opens the two doors', () => {
  setup();
  expect(screen.getByRole('link', { name: /See experience & résumé/ })).toHaveAttribute('href', '/about#experience');
  expect(screen.getByRole('link', { name: /Let's scope it together/ })).toHaveAttribute('href', '/contact?intent=project');
});
