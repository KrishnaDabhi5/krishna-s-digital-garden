import type { SitePost } from "@/content/posts";
import { postDescription } from "@/content/posts";
import { SERVICES, STEPS } from "@/content/offer";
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

/** Krishna's services for /services: one ProfessionalService with an offer catalogue. No prices, by design. */
export function servicesJsonLd() {
  return {
    "@context": CONTEXT,
    "@type": "ProfessionalService",
    "@id": `${site.url}/services#service`,
    name: `${site.name}: AI automation and consulting`,
    url: `${site.url}/services`,
    image: IMAGE,
    provider: personRef(),
    areaServed: "Worldwide",
    address: { "@type": "PostalAddress", addressLocality: "Surat", addressRegion: "Gujarat", addressCountry: "IN" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: [
        ...SERVICES.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.body } })),
        ...STEPS.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.body }, ...(s.free ? { price: "0", priceCurrency: "USD" } : {}) })),
      ],
    },
  };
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

/** The Lab: a page of three small web apps that run in the browser. */
export function labJsonLd(demos: { id: string; name: string; description: string }[]) {
  return {
    "@context": CONTEXT,
    "@type": "CollectionPage",
    url: `${site.url}/lab`,
    name: `Lab · ${site.name}`,
    author: personRef(),
    hasPart: demos.map((d) => ({
      "@type": "WebApplication",
      name: d.name,
      description: d.description,
      url: `${site.url}/lab#${d.id}`,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any (runs in the browser)",
      isAccessibleForFree: true,
      author: personRef(),
    })),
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
