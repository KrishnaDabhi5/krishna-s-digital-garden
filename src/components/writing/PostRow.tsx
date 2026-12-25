import { Link } from "react-router-dom";
import type { SitePost } from "@/content/posts";
import { formatDate } from "@/lib/dates";

/** "20 May 2026 · 6 min read · 1,234 tokens", or "… · on Medium ↗" for a post that lives on Medium. */
export function postMeta(post: SitePost): string {
  const date = formatDate(post.date);
  if (post.isExternal) return `${date} · on Medium ↗`;
  return `${date} · ${post.readingMinutes} min read · ${(post.tokens ?? 0).toLocaleString("en-US")} tokens`;
}

/** The post's title as a link: to its page here, or out to Medium in a new tab. */
export function PostLink({ post, className }: { post: SitePost; className?: string }) {
  if (post.isExternal) {
    return (
      <a href={post.externalUrl} target="_blank" rel="noopener noreferrer" className={className}>
        {post.title}
      </a>
    );
  }
  return (
    <Link to={`/writing/${post.slug}`} className={className}>
      {post.title}
    </Link>
  );
}

/** One post in a list: title, date with reading time and tokens, and tags. */
export function PostRow({ post }: { post: SitePost }) {
  return (
    <article className="post-row">
      <h3 className="post-row__title">
        <PostLink post={post} className="sweep" />
      </h3>
      <p className="mono-label post-row__meta">{postMeta(post)}</p>
      {post.tags.length > 0 && (
        <ul className="chips post-row__tags" aria-label="Tags">
          {post.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
    </article>
  );
}
