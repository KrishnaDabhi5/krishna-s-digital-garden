import { it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import fs from 'node:fs';
import { DetectionPortrait } from './DetectionPortrait';
it('serves sized modern images with honest alt text', () => {
  render(<DetectionPortrait temperature={0.45} />);
  const img = screen.getByRole('img', { name: 'Krishna Dabhi in a coffee-brown suit, holding a laptop' });
  expect(img).toHaveAttribute('width', '864');
  expect(img).toHaveAttribute('height', '1152');
  const sources = document.querySelectorAll('picture source');
  expect([...sources].map((s) => s.getAttribute('type'))).toEqual(['image/avif', 'image/webp']);
  expect(sources[0].getAttribute('srcset')).toContain('portrait-648.avif 648w');
  ['432', '648', '864'].forEach((w) => expect(fs.statSync(`public/images/portrait/portrait-${w}.avif`).size).toBeLessThan(200_000));
});
it('labels boxes calmly, then playfully above temperature 1', () => {
  const { rerender } = render(<DetectionPortrait temperature={0.45} />);
  expect(screen.getByText('gold_chain')).toBeInTheDocument();
  rerender(<DetectionPortrait temperature={1.1} />);
  expect(screen.getByText('laptop (47 tabs open)')).toBeInTheDocument();
});
it('never claims a live model run', () => {
  render(<DetectionPortrait temperature={0.45} />);
  expect(screen.getByText('fig. 1 — detection overlay in the style of my YOLOv8 project')).toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/\bfps\b/i);
});
it('shows final confidences at once with reduced motion', () => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce') }));
  render(<DetectionPortrait temperature={0.45} />);
  expect(screen.getByText('0.99')).toBeInTheDocument();
});
