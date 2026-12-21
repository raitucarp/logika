import { endsWith } from "lodash-es";
/**
 * Search titles and descriptions say what a page teaches, in plain words; how it is
 * presented (a story, a game) comes second. Pages without their own copy fall back to the catalog.
 */
import type { FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";
import navigationCopy from "@/data/copy/navigation.json";
import seoCopy from "@/data/copy/seo.json";
import type { Crumb, PageLink } from "./json-linked-data";

interface PartSeoCopy {
  readonly title: string;
  readonly description: string;
}

export interface FormatSeoCopy {
  readonly label: string;
  readonly note: string;
}

const { parts, sections, formats } = seoCopy.pages;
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
