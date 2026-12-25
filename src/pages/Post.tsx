import { Link, useParams } from "react-router-dom";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { ReadingProgress } from "@/components/writing/ReadingProgress";
import { postMeta } from "@/components/writing/PostRow";
import { TableOfContents } from "@/components/writing/TableOfContents";
import { adjacentPosts, getPost, postDescription, postHeadings } from "@/content/posts";
import { formatDate } from "@/lib/dates";
import { Seo } from "@/seo/Seo";
import { blogPostingJsonLd } from "@/seo/jsonld";
import NotFound from "./NotFound";
import { StreamTitle } from "@/components/site/StreamTitle";

export default function Post() {
  const { slug = "" } = useParams();
  const post = getPost(slug);
  if (!post) return <NotFound />;

  const headings = postHeadings(post.content);
  const { newer, older } = adjacentPosts(post.slug);
  // Each <h2> takes the next id from postHeadings, in document order.
  let next = 0;
  const components: Components = {
    h2: ({ node: _node, ...props }) => <h2 id={headings[next++]?.id} {...props} />,
  };

  return (
    <article className="page post-page">
      <ReadingProgress targetId="post-body" />
      <Seo
        title={post.title}
        description={postDescription(post)}
        path={`/writing/${post.slug}`}
        type="article"
        jsonLd={blogPostingJsonLd(post)}
      />
      <p className="mono-label">
        <Link to="/writing">Writing</Link> / {formatDate(post.date)}
      </p>
      <header className="page-head">
        <StreamTitle text={post.title} className="page-title--post" />
        <p className="mono-label post-row__meta">{postMeta(post)}</p>
        <ul className="chips" aria-label="Tags">
          {post.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </header>
      <div className="post-layout">
        <TableOfContents headings={headings} />
        <div id="post-body" className="prose-article">
          <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]} components={components}>
            {post.content}
          </ReactMarkdown>
        </div>
      </div>
      {(newer || older) && (
        <nav aria-label="More writing" className="post-nav">
          {newer ? (
            <Link to={`/writing/${newer.slug}`} className="post-nav__link">
              <span className="mono-label">← Newer:</span> {newer.title}
            </Link>
          ) : (
            <span />
          )}
          {older && (
            <Link to={`/writing/${older.slug}`} className="post-nav__link post-nav__link--older">
              <span className="mono-label">Older:</span> {older.title} <span aria-hidden="true">→</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
