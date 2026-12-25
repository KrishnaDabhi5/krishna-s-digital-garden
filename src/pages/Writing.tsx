import { useMemo, useState } from "react";
import PostCard from "@/components/posts/PostCard";
import SearchBar from "@/components/posts/SearchBar";
import TagFilter from "@/components/posts/TagFilter";
import { allTags, getPosts } from "@/content/posts";
import { Seo } from "@/seo/Seo";

export default function Writing() {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("All");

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

  return (
    <div className="page page--narrow">
      <Seo title="Writing" description={"Notes and articles by Krishna Dabhi on AI, data engineering, automation and freelancing."} path="/writing" />
      <header className="page-head">
        <h1 className="page-title">Writing</h1>
        <p className="lede">Notes on AI, data engineering, automation and freelancing.</p>
      </header>
      <SearchBar value={query} onChange={setQuery} />
      <TagFilter tags={allTags} activeTag={activeTag} onTagChange={setActiveTag} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visible.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
      {visible.length === 0 && <p className="py-12 text-center text-secondary">No posts match that search.</p>}
    </div>
  );
}
