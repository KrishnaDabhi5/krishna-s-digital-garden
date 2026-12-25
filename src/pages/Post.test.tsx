import { it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import { getPost, postHeadings } from '@/content/posts';

const ETL = 'etl-pipeline-best-practices-lessons-from-building-real-pipelines';
const at = (path: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter></HelmetProvider>);

it('lists the headings and links to them', () => {
  const { container } = at(`/writing/${ETL}`);
  const toc = screen.getByRole('navigation', { name: 'On this page' });
  const links = within(toc).getAllByRole('link');
  const headings = postHeadings(getPost(ETL)!.content);
  expect(links.map((a) => a.textContent)).toEqual(headings.map((h) => h.text));
  links.forEach((a, i) => {
    expect(a).toHaveAttribute('href', `#${headings[i].id}`);
    expect(container.querySelector(`h2#${headings[i].id}`)).toHaveTextContent(headings[i].text);
  });
});
it('shows reading time and the token count', () => {
  at(`/writing/${ETL}`);
  expect(screen.getByText(/min read · [\d,]+ tokens/)).toBeInTheDocument();
});
it('links to the newer and older posts', () => {
  at(`/writing/${ETL}`);
  const nav = screen.getByRole('navigation', { name: 'More writing' });
  expect(within(nav).queryByRole('link', { name: /Newer/ })).toBeNull();
  expect(within(nav).getByRole('link', { name: /Older: My Freelance Journey/ }))
    .toHaveAttribute('href', '/writing/my-freelance-journey-what-three-years-of-working-with-international-clients-taught-me');
});
it('numbers duplicate headings', () =>
  expect(postHeadings('## A\n\n## A')).toEqual([{ id: 'a', text: 'A' }, { id: 'a-2', text: 'A' }]));
