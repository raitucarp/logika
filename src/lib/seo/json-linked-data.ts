/** schema.org structured data. Fields left undefined drop out when JsonLd serialises them. */
import { isEmpty, map } from "lodash-es";
import siteCopy from "@/data/copy/site.json";
import seoCopy from "@/data/copy/seo.json";
import navigationCopy from "@/data/copy/navigation.json";
import { absoluteUrl, openGraphImageFor } from "./urls";

export interface Crumb {
  readonly name: string;
  /** Root-relative path; leave out for the current (last) page. */
  readonly path?: string;
}

export type PageLink = Required<Crumb>;

export interface LearningResourceInput {
  readonly name: string;
  readonly description: string;
  readonly path: string;
  readonly imageKey?: string;
  /** Kind of material, e.g. the format title ("Cerita Pendek"). */
  readonly resourceType?: string;
  /** Concepts this page teaches (topic concept labels). */
  readonly teaches?: readonly string[];
  readonly isPartOf?: PageLink;
  readonly hasPart?: readonly PageLink[];
  /** Original source this material is adapted from. */
  readonly sourceUrl?: string;
}

export interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

const SCHEMA_CONTEXT = "https://schema.org";
const PAGE_LANGUAGE = "id";
const { educationalLevel, audience: educationalRole, license, sourceName } = seoCopy.learningResource;

interface PublisherOfInput {
  name: string;
  url: string;
}

const publisherOf = ({ name, url }: PublisherOfInput) => ({ "@type": "Person", name, url });
export const PUBLISHER = publisherOf(seoCopy.publisher);

const listItemOf = (crumb: Crumb, index: number) => {
  const { name, path } = crumb;
  const position = index + 1;
  const item = path ? absoluteUrl(path) : undefined;
  return { "@type": "ListItem", position, name, item };
};

/** schema.org BreadcrumbList — Google's breadcrumb rich result (all languages). */
export function breadcrumbJsonLinkedData(crumbs: readonly Crumb[]) {
  const itemListElement = map(crumbs, listItemOf);
  return { "@context": SCHEMA_CONTEXT, "@type": "BreadcrumbList", itemListElement };
}

const linkedResourceOf = (pageLink: PageLink) => {
  const { name, path } = pageLink;
  const url = absoluteUrl(path);
  return { "@type": "LearningResource", name, url };
};

const basedOnOf = (url: string) => {
  const name = sourceName;
  return { "@type": "CreativeWork", name, url, license };
};

/** schema.org LearningResource describing a topic or one of its formats. */
export function learningResourceJsonLinkedData(learningResourceInput: LearningResourceInput) {
  const { name, description, path, imageKey, resourceType, sourceUrl } = learningResourceInput;
  const { teaches: taughtConcepts, isPartOf: parentPage, hasPart: childPages } = learningResourceInput;
  const url = absoluteUrl(path);
  const { url: imagePath } = openGraphImageFor(imageKey);
  const image = absoluteUrl(imagePath);
  const inLanguage = PAGE_LANGUAGE;
  const audience = { "@type": "EducationalAudience", educationalRole };
  const author = PUBLISHER;
  const publisher = PUBLISHER;
  const learningResourceType = resourceType || undefined;
  const teaches = isEmpty(taughtConcepts) ? undefined : taughtConcepts;
  const isPartOf = parentPage ? linkedResourceOf(parentPage) : undefined;
  const hasPart = isEmpty(childPages) ? undefined : map(childPages, linkedResourceOf);
  const isBasedOn = sourceUrl ? basedOnOf(sourceUrl) : undefined;
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "LearningResource",
    name,
    description,
    url,
    image,
    inLanguage,
    isAccessibleForFree: true,
    educationalLevel,
    audience,
    license,
    author,
    publisher,
    learningResourceType,
    teaches,
    isPartOf,
    hasPart,
    isBasedOn,
  };
}

const questionOf = ({ question, answer }: FaqItem) => {
  const name = question;
  const text = answer;
  const acceptedAnswer = { "@type": "Answer", text };
  return { "@type": "Question", name, acceptedAnswer };
};

/**
 * schema.org FAQPage. Google retired the FAQ rich result in 2026, but the markup
 * still describes the page accurately for other search engines and AI crawlers.
 */
export function faqJsonLinkedData(faqItems: readonly FaqItem[]) {
  const inLanguage = PAGE_LANGUAGE;
  const mainEntity = map(faqItems, questionOf);
  return { "@context": SCHEMA_CONTEXT, "@type": "FAQPage", inLanguage, mainEntity };
}

const websiteJsonLinkedData = () => {
  const { siteName: name, baseUrl: url, jsonLdDescription: description } = siteCopy;
  const { name: alternateName } = navigationCopy.brand;
  const inLanguage = PAGE_LANGUAGE;
  const { url: siteImagePath } = openGraphImageFor();
  const image = absoluteUrl(siteImagePath);
  const publisher = PUBLISHER;
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "WebSite",
    name,
    alternateName,
    url,
    inLanguage,
    description,
    image,
    publisher,
  };
};

/** Site-wide WebSite + publisher graph, rendered once in the root layout. */
export const WEBSITE_JSON_LINKED_DATA = websiteJsonLinkedData();
