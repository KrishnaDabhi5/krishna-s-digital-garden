import { Link } from "react-router-dom";
import { Reveal } from "@/components/case/Reveal";
import { PostRow } from "@/components/writing/PostRow";
import { getPosts } from "@/content/posts";

export function LatestWriting() {
  return (
    <Reveal className="home-section" aria-labelledby="home-writing">
      <div className="home-section__head">
        <h2 id="home-writing" className="section-title">
          Latest writing
        </h2>
        <Link to="/writing" className="text-link">
          All writing →
        </Link>
      </div>
      <ul className="post-list">
        {getPosts()
          .slice(0, 3)
          .map((post) => (
            <li key={post.slug}>
              <PostRow post={post} />
            </li>
          ))}
      </ul>
    </Reveal>
  );
}
