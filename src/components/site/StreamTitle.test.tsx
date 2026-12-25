import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StreamTitle } from './StreamTitle';

it('is one readable heading made of word pieces', () => {
  render(<StreamTitle text="Traffic-sign detection with YOLOv8" />);
  const h1 = screen.getByRole('heading', { level: 1, name: 'Traffic-sign detection with YOLOv8' });
  expect(h1.querySelectorAll('.stw[aria-hidden="true"]')).toHaveLength(4);
  expect(h1).toHaveTextContent('Traffic-sign detection with YOLOv8');
  expect(h1.style.getPropertyValue('--step')).toBe('70');
});
it('fits long titles into 900 ms', () => {
  render(<StreamTitle text={Array(30).fill('word').join(' ')} />);
  expect(screen.getByRole('heading').style.getPropertyValue('--step')).toBe('30');
});
