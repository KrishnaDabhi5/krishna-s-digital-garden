import { Link } from "react-router-dom";
import { postDescription, type SitePost } from "@/content/posts";
import { PostLink, postMeta } from "./PostRow";

/** The lead post on the Writing page. */
export function FeaturedPost({ post }: { post: SitePost }) {
  return (
    <section aria-label="Featured post" className="featured-post">
      <p className="mono-label">Featured</p>
      <h2 className="featured-post__title">
        <PostLink post={post} className="sweep" />
      </h2>
      <p className="mono-label post-row__meta">{postMeta(post)}</p>
      <p className="featured-post__excerpt">{postDescription(post, 240)}</p>
      {!post.isExternal && (
        <Link to={`/writing/${post.slug}`} className="text-link" aria-hidden="true" tabIndex={-1}>
          Read it →
        </Link>
      )}
    </section>
  );
}
