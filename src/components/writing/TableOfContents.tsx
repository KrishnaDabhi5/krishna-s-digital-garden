/** "On this page" links for a post with three or more sections. */
export function TableOfContents({ headings }: { headings: { id: string; text: string }[] }) {
  if (headings.length < 3) return null;
  return (
    <nav aria-label="On this page" className="toc">
      <p className="mono-label">On this page</p>
      <ol>
        {headings.map((h) => (
          <li key={h.id}>
            <a href={`#${h.id}`}>{h.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
