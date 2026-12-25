import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { getPost, postDescription } from "@/content/posts";
import { Seo } from "@/seo/Seo";
import { blogPostingJsonLd } from "@/seo/jsonld";
import NotFound from "./NotFound";

export default function Post() {
  const { slug = "" } = useParams();
  const post = getPost(slug);
  if (!post) return <NotFound />;

  return (
    <article className="page page--narrow">
      <Seo
        title={post.title}
        description={postDescription(post)}
        path={`/writing/${post.slug}`}
        type="article"
        jsonLd={blogPostingJsonLd(post)}
      />
      <p className="mono-label">
        <Link to="/writing">Writing</Link> / {post.date}
      </p>
      <header className="page-head">
        <h1 className="page-title page-title--post">{post.title}</h1>
        <ul className="chips">
          {post.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </header>
      <div className="prose-article">
        <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
          {post.content}
        </ReactMarkdown>
      </div>
    </article>
  );
}
