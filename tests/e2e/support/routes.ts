import { FORMAT_SEQUENCE, OPENLOGIC_PARTS, getLiveSections, getSectionUrl, type FormatSlug } from "@/data/catalog";
import type { SectionNode } from "@/data/catalog/types";
import { getGameBySection } from "@/data/games";

export const STATIC_PATHS = [
  "/",
  "/peta/",
  "/jelajah/",
  "/kamus/",
  "/profil/",
  "/tentang/",
  "/bantuan/",
  "/privasi/",
  "/ketentuan/",
  "/lisensi/",
];

export const LIVE_SECTIONS = getLiveSections();

export const pageUrlOf = (section: SectionNode, formatSlug?: FormatSlug) => `${getSectionUrl(section, formatSlug)}/`;

/** Only published parts get a page; the rest are announced on the map but have no route yet. */
export const PART_PATHS = OPENLOGIC_PARTS.filter(({ status }) => status === "live").map(({ slug }) => `/${slug}/`);

export const TOPIC_PATHS = LIVE_SECTIONS.map((section) => pageUrlOf(section));

const FORMAT_SLUGS = FORMAT_SEQUENCE.map(({ slug }) => slug);
const shouldVisitAllFormats = process.env.E2E_ALL_FORMATS === "1";

/**
 * One format per topic, rotating through the formats so every format is seen on some topic; with
 * E2E_ALL_FORMATS=1, every format of every topic.
 */
export const FORMAT_PATHS = LIVE_SECTIONS.flatMap((section, sectionIndex) => {
  const rotatingFormat = FORMAT_SLUGS[sectionIndex % FORMAT_SLUGS.length];
  const formatsToVisit = shouldVisitAllFormats ? FORMAT_SLUGS : [rotatingFormat];
  return formatsToVisit.map((formatSlug) => pageUrlOf(section, formatSlug));
});

export const GAME_SECTIONS = LIVE_SECTIONS.filter(({ slug }) => Boolean(getGameBySection(slug)));
