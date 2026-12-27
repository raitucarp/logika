import { compact, endsWith, map } from "lodash-es";
/**
 * Search titles and descriptions say what a page teaches, in plain words; how it is
 * presented (a story, a game) comes second. Pages without their own copy fall back to the catalog.
 */
import type { FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";
import navigationCopy from "@/data/copy/navigation.json";
import seoCopy from "@/data/copy/seo.json";
import type { Crumb, PageLink } from "./json-linked-data";
import { fittingTitle } from "./search-snippet";

interface PartSeoCopy {
  readonly title: string;
  readonly description: string;
}

export interface FormatSeoCopy {
  readonly label: string;
  readonly note: string;
}

const { parts, sections, formats, sectionTitleSuffix, formatTitleSeparator } = seoCopy.pages;
const PART_COPY: Readonly<Record<string, PartSeoCopy | undefined>> = parts;
const SECTION_DESCRIPTIONS: Readonly<Record<string, string | undefined>> = sections;
const FORMAT_COPY: Readonly<Record<string, FormatSeoCopy | undefined>> = formats;
const TRAILING_SLASH = "/";
const HOME_PATH = "/";

export const crumbOf = (name: string): Crumb => ({ name });

export const pageLinkOf = (name: string, path: string): PageLink => ({ name, path });

export const HOME_CRUMB = pageLinkOf(navigationCopy.sectionPage.breadcrumbHome, HOME_PATH);

/** Canonical paths always end with "/" because the export uses trailingSlash. */
export const slashed = (path: string) => (endsWith(path, TRAILING_SLASH) ? path : `${path}${TRAILING_SLASH}`);

export const partPath = ({ slug }: PartNode) => `/${slug}/`;

export const partCopy = ({ slug }: PartNode) => PART_COPY[slug];

export const sectionDescription = ({ slug, summary }: SectionNode) => SECTION_DESCRIPTIONS[slug] ?? summary;

export const formatCopy = (formatDefinition: FormatDefinition): FormatSeoCopy => {
  const { slug, title: label, description: note } = formatDefinition;
  const catalogCopy = { label, note };
  return FORMAT_COPY[slug] ?? catalogCopy;
};

/** Shown title plus the textbook term in brackets, so searches for the term still find the page. */
export const searchTitle = ({ title, formalTitle }: SectionNode) => (formalTitle ? `${title} (${formalTitle})` : title);

/**
 * A page's two titles: the full one for share cards, where there is room, and the one for search results, which
 * falls back to the textbook term so the word people search for is never cut off.
 */
export interface PageTitles {
  readonly full: string;
  readonly search: string;
}

/** In order of preference: the term with the suffix, the term before the shown title, then the term alone. */
const termAlternatives = (formalTitle: string, title: string) => [
  `${formalTitle}${sectionTitleSuffix}`,
  `${formalTitle}${formatTitleSeparator}${title}`,
  formalTitle,
];

/** Last resort when even the term alone is too long: the short name, which still names the subject. */
const shortAlternatives = (shortTitle: string | undefined) =>
  shortTitle ? [`${shortTitle}${sectionTitleSuffix}`, shortTitle] : [];

export const sectionTitles = (section: SectionNode): PageTitles => {
  const { title, formalTitle, shortTitle } = section;
  const full = `${searchTitle(section)}${sectionTitleSuffix}`;
  const termFirst = formalTitle ? termAlternatives(formalTitle, title) : [title];
  const alternatives = [...termFirst, ...shortAlternatives(shortTitle)];
  const search = fittingTitle(full, alternatives);
  return { full, search };
};

/** Every candidate keeps the format's name, so the formats of one topic never share a search title. */
export const formatTitles = (section: SectionNode, label: string): PageTitles => {
  const { shortTitle, formalTitle } = section;
  const withLabel = (name: string) => `${name}${formatTitleSeparator}${label}`;
  const full = withLabel(searchTitle(section));
  const alternatives = map(compact([formalTitle, shortTitle]), withLabel);
  const search = fittingTitle(full, alternatives);
  return { full, search };
};
