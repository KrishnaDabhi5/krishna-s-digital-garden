import { it, expect } from 'vitest';
import { render } from '@testing-library/react';
import headline from '@/content/generated/headline-tokens.json';
import type { Band } from '@/content/hero';
import { TokenHeadline } from './TokenHeadline';

// Browsers may break a line between two inline-block tokens, so "LLMs," could end up as "L / LMs,".
// Every word's tokens must sit in one unbreakable group.
it.each([0, 1, 2, 3] as Band[])('keeps each word of band %s in one unbreakable group', (band) => {
  const { container } = render(<TokenHeadline band={band} temperature={0} />);
  const words = [...container.querySelectorAll('.tok-word')].map((w) => w.textContent);
  expect(words).toEqual(headline.bands[band].text.split(' '));
  expect(container.querySelectorAll('.tok-word > .tok')).toHaveLength(headline.bands[band].tokens.length);
});
