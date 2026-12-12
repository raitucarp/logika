import siteCopy from "@/data/copy/site.json";
import seoCopy from "@/data/copy/seo.json";
import navCopy from "@/data/copy/navigation.json";
import { absoluteUrl, ogImageFor } from "./urls";

export interface Crumb {
  name: string;
  /** Root-relative path; leave out for the current (last) page. */
  path?: string;
}

const publisher = { "@type": "Person", name: seoCopy.publisher.name, url: seoCopy.publisher.url };

/** schema.org BreadcrumbList — Google's breadcrumb rich result (all languages). */
export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(c.path ? { item: absoluteUrl(c.path) } : {}),
    })),
  };
}

interface LearningResourceInput {
  name: string;
  description: string;
  path: string;
  imageKey?: string;
  /** Kind of material, e.g. the format title ("Cerita Pendek"). */
  resourceType?: string;
  /** Concepts this page teaches (topic concept labels). */
  teaches?: string[];
  isPartOf?: Crumb & { path: string };
  hasPart?: (Crumb & { path: string })[];
  /** Original source this material is adapted from. */
  sourceUrl?: string;
}

/** schema.org LearningResource describing a topic or one of its formats. */
export function learningResourceJsonLd(input: LearningResourceInput) {
  const { learningResource: lr } = seoCopy;
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    image: absoluteUrl(ogImageFor(input.imageKey).url),
    inLanguage: "id",
    isAccessibleForFree: true,
    educationalLevel: lr.educationalLevel,
    audience: { "@type": "EducationalAudience", educationalRole: lr.audience },
    license: lr.license,
    author: publisher,
    publisher,
    ...(input.resourceType ? { learningResourceType: input.resourceType } : {}),
    ...(input.teaches?.length ? { teaches: input.teaches } : {}),
    ...(input.isPartOf
      ? { isPartOf: { "@type": "LearningResource", name: input.isPartOf.name, url: absoluteUrl(input.isPartOf.path) } }
      : {}),
    ...(input.hasPart?.length
      ? { hasPart: input.hasPart.map((p) => ({ "@type": "LearningResource", name: p.name, url: absoluteUrl(p.path) })) }
      : {}),
    ...(input.sourceUrl
      ? { isBasedOn: { "@type": "CreativeWork", name: lr.sourceName, url: input.sourceUrl, license: lr.license } }
      : {}),
  };
}

/**
 * schema.org FAQPage. Google retired the FAQ rich result in 2026, but the markup
 * still describes the page accurately for other search engines and AI crawlers.
 */
export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "id",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.question,
      acceptedAnswer: { "@type": "Answer", text: it.answer },
    })),
  };
}

/** Site-wide WebSite + publisher graph, rendered once in the root layout. */
export const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteCopy.siteName,
  alternateName: navCopy.brand.name,
  url: siteCopy.baseUrl,
  inLanguage: "id",
  description: siteCopy.jsonLdDescription,
  image: absoluteUrl(ogImageFor().url),
  publisher,
};
