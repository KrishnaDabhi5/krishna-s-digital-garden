import { useMemo, useState } from "react";
import { FeaturedPost } from "@/components/writing/FeaturedPost";
import { PostRow } from "@/components/writing/PostRow";
import { allTags, featuredPost, getPosts } from "@/content/posts";
import { Seo } from "@/seo/Seo";
import { StreamTitle } from "@/components/site/StreamTitle";

export default function Writing() {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("All");
  const filtering = query.trim() !== "" || activeTag !== "All";
  const featured = featuredPost();

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return getPosts().filter((post) => {
      const matchesQuery =
        q === "" ||
        post.title.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        Boolean(post.excerpt?.toLowerCase().includes(q));
      const matchesTag = activeTag === "All" || post.tags.some((tag) => tag.toLowerCase() === activeTag.toLowerCase());
      return matchesQuery && matchesTag;
    });
  }, [query, activeTag]);
  // While searching or filtering, the featured post joins the list instead of sitting above it.
  const rows = filtering ? visible : visible.filter((p) => p.slug !== featured.slug);

  return (
    <div className="page page--narrow">
      <Seo title="Writing" description={"Notes and articles by Krishna Dabhi on AI, data engineering, automation and freelancing."} path="/writing" />
      <header className="page-head">
        <StreamTitle text="Writing" />
        <p className="lede">Notes on AI, data engineering, automation and freelancing.</p>
      </header>
      {!filtering && <FeaturedPost post={featured} />}
      <div className="writing-tools">
        <label className="writing-search">
          <span className="mono-label">Search posts</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Title, tag or topic" />
        </label>
        <div role="group" aria-label="Filter by tag" className="filter-chips">
          {allTags.map((tag) => (
            <button key={tag} type="button" aria-pressed={activeTag === tag} onClick={() => setActiveTag(tag)}>
              {tag}
            </button>
          ))}
        </div>
      </div>
      <h2 id="all-posts" className="sr-only">
        All posts
      </h2>
      <ul aria-labelledby="all-posts" className="post-list">
        {rows.map((post) => (
          <li key={post.slug}>
            <PostRow post={post} />
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="post-list__empty">No posts match that search.</p>}
    </div>
  );
}
