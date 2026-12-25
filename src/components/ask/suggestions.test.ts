import { it, expect } from 'vitest';
import index from '@/content/generated/ask-index.json';
import { buildEngine } from '@/ask/engine';
import type { AskIndex } from '@/ask/types';
import { getProject, projects } from '@/content/projects';
import { suggestionsFor } from './suggestions';

it('uses the client name when it is shown', () =>
  expect(suggestionsFor(getProject('strategic-layer-ai-search')!)).toEqual([
    'What did you build for Strategic Layer?',
    'What stack did Strategic Layer use?',
    'What was the result of Strategic Layer?',
  ]));
it('uses the title when there is no named client', () =>
  expect(suggestionsFor(getProject('traffic-sign-detection')!)[0]).toBe('How did you build Traffic-sign detection with YOLOv8?'));
it('suggests only questions the notes can answer', () => {
  const engine = buildEngine(index as AskIndex);
  for (const p of projects.filter((x) => x.status === 'full'))
    for (const q of suggestionsFor(p)) expect(engine.answer(q).status, q).toBe('answered');
});
it('answers with content, never by quoting a title or heading back', () => {
  const engine = buildEngine(index as AskIndex);
  const labels = new Set((index as AskIndex).passages.flatMap((p) => p.source.split(' · ')).map((s) => `${s}.`));
  for (const p of projects.filter((x) => x.status === 'full'))
    for (const q of suggestionsFor(p)) engine.answer(q).sentences.forEach((s) => expect(labels.has(s.text), `${q} → ${s.text}`).toBe(false));
});
it('answers a stack question with the stack', () => {
  const a = buildEngine(index as AskIndex).answer('What stack did Strategic Layer use?');
  expect(a.sentences[0].text).toMatch(/^Stack: /);
});
