import { it, expect } from 'vitest';
import { slugify } from './slug';
it('makes readable slugs', () => {
  expect(slugify('ETL Pipeline Best Practices: Lessons From Building Real Pipelines')).toBe('etl-pipeline-best-practices-lessons-from-building-real-pipelines');
  expect(slugify('How I Stopped Drowning in “Little Tasks” (Thanks to viaSocket)')).toBe('how-i-stopped-drowning-in-little-tasks-thanks-to-viasocket');
  expect(slugify('Let’s talk about NLP')).toBe('lets-talk-about-nlp');
  expect(slugify('  Ünïcode — dashes  ')).toBe('unicode-dashes');
});
