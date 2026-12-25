import { it, expect } from 'vitest';
import { parseFrontmatter } from './frontmatter';

it('reads JSON values and the body', () => {
  const { data, body } = parseFrontmatter('---\ntitle: "A: B"\ntags: ["x", "y"]\nfeatured: true\n---\n\n# Hi\n');
  expect(data).toEqual({ title: 'A: B', tags: ['x', 'y'], featured: true });
  expect(body).toBe('# Hi\n');
});
it('rejects a line that is not key: JSON', () => expect(() => parseFrontmatter('---\ntitle: oops\n---\n')).toThrow(/title/));
