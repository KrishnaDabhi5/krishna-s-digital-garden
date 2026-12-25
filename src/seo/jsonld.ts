import type { SitePost } from "@/content/posts";
import { postDescription } from "@/content/posts";
import { profile } from "@/content/profile";
import type { Project } from "@/content/projects";
import { site } from "@/content/site";
import { DEFAULT_SHARE_IMAGE } from "./Seo";

const CONTEXT = "https://schema.org";
const PERSON_ID = `${site.url}/#person`;
const IMAGE = `${site.url}${DEFAULT_SHARE_IMAGE}`;

/** A short reference to Krishna inside other objects. */
const personRef = () => ({ "@type": "Person", "@id": PERSON_ID, name: site.name, url: site.url });

/** The full Person, without @context, for embedding. No phone number and no email, by design. */
function personNode() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: site.name,
    jobTitle: profile.title,
    url: site.url,
    image: IMAGE,
    address: { "@type": "PostalAddress", addressLocality: "Surat", addressRegion: "Gujarat", addressCountry: "IN" },
    sameAs: site.socials.map((social) => social.href),
    knowsAbout: profile.skills[0].items,
  };
}

export function personJsonLd() {
  return { "@context": CONTEXT, ...personNode() };
}

export function websiteJsonLd() {
  return {
    "@context": CONTEXT,
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: `${site.url}/`,
    name: site.name,
    inLanguage: "en",
    author: personRef(),
  };
}

export function profilePageJsonLd() {
  return {
    "@context": CONTEXT,
    "@type": "ProfilePage",
    url: `${site.url}/about`,
    name: `About ${site.name}`,
    mainEntity: personNode(),
  };
}

export function blogPostingJsonLd(post: SitePost) {
  const url = `${site.url}/writing/${post.slug}`;
  return {
    "@context": CONTEXT,
    "@type": "BlogPosting",
    headline: post.title,
    description: postDescription(post),
    datePublished: post.date,
    url,
    mainEntityOfPage: url,
    image: IMAGE,
    inLanguage: "en",
    keywords: post.tags.join(", "),
    author: personRef(),
  };
}

export function projectJsonLd(project: Project) {
  return {
    "@context": CONTEXT,
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    url: `${site.url}/work/${project.slug}`,
    keywords: [...project.tags, ...project.stack].join(", "),
    creator: personRef(),
  };
}
