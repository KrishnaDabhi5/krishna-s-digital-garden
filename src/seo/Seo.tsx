import { Helmet } from "react-helmet-async";
import { site } from "@/content/site";

export const DEFAULT_SHARE_IMAGE = "/images/portrait/portrait-864.jpg";

type SeoProps = {
  /** Page title; the home page leaves it out and gets site.homeTitle. */
  title?: string;
  description: string;
  /** Path from the site root, e.g. "/about". */
  path: string;
  image?: string;
  type?: "website" | "article" | "profile";
  jsonLd?: object | object[];
  noindex?: boolean;
};

const absolute = (pathOrUrl: string) => (/^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${site.url}${pathOrUrl}`);

/** JSON for a <script> tag: "<" is escaped so content can never close the tag. */
const safeJson = (value: object) => JSON.stringify(value).replace(/</g, "\\u003c");

/** Title, description, canonical, Open Graph, Twitter and JSON-LD for one page. */
export function Seo({ title, description, path, image = DEFAULT_SHARE_IMAGE, type = "website", jsonLd, noindex = false }: SeoProps) {
  const fullTitle = title ? `${title} · ${site.name}` : site.homeTitle;
  const url = `${site.url}${path}`;
  const blocks = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex" />}
      <meta property="og:site_name" content={site.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={absolute(image)} />
      <meta name="twitter:card" content="summary_large_image" />
      {blocks.map((block, i) => (
        <script key={i} type="application/ld+json">
          {safeJson(block)}
        </script>
      ))}
    </Helmet>
  );
}
