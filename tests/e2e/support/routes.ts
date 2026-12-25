import {
  FORMAT_SEQUENCE,
  OPENLOGIC_PARTS,
  getChapterUrl,
  getLiveSections,
  getSectionFormats,
  getSectionUrl,
  type FormatSlug,
} from "@/data/catalog";
import type { ChapterNode, SectionNode, PartNode, FormatDefinition } from "@/data/catalog/types";
import { getGameBySection } from "@/data/games";

export const STATIC_PATHS = [
  "/",
  "/peta/",
  "/jelajah/",
  "/kamus/",
  "/ulang-ingat/",
  "/profil/",
  "/tentang/",
  "/bantuan/",
  "/privasi/",
  "/ketentuan/",
  "/lisensi/",
];

export const LIVE_SECTIONS = getLiveSections();

export const pageUrlOf = (section: SectionNode, formatSlug?: FormatSlug) => `${getSectionUrl(section, formatSlug)}/`;

const isLive = ({ status }: PartNode) => status === "live";
const createPartPath = ({ slug }: PartNode) => `/${slug}/`;

/** Only published parts get a page; the rest are announced on the map but have no route yet. */
export const PART_PATHS = OPENLOGIC_PARTS.filter(isLive).map(createPartPath);

const isLiveChapter = ({ status }: ChapterNode) => status === "live";
const createChapterPath = (chapter: ChapterNode) => `${getChapterUrl(chapter)}/`;
const listChapterPaths = ({ chapters }: PartNode) => chapters.filter(isLiveChapter).map(createChapterPath);

/** Published chapters of published parts. */
export const CHAPTER_PATHS = OPENLOGIC_PARTS.filter(isLive).flatMap(listChapterPaths);

const createTopicPath = (section: SectionNode) => pageUrlOf(section);

export const TOPIC_PATHS = LIVE_SECTIONS.map(createTopicPath);

const readSlug = ({ slug }: FormatDefinition) => slug;

const FORMAT_SLUGS = FORMAT_SEQUENCE.map(readSlug);
const shouldVisitAllFormats = process.env.E2E_ALL_FORMATS === "1";

const createFormatPaths = (section: SectionNode, sectionIndex: number) => {
  const offeredFormats = getSectionFormats(section).map(readSlug);
  const rotatingFormat = FORMAT_SLUGS[sectionIndex % FORMAT_SLUGS.length];
  const isRotatingFormatOffered = offeredFormats.includes(rotatingFormat);
  const visitedFormat = isRotatingFormatOffered ? rotatingFormat : offeredFormats[sectionIndex % offeredFormats.length];
  const formatsToVisit = shouldVisitAllFormats ? offeredFormats : [visitedFormat];
  const readPageUrl = (formatSlug: FormatSlug) => pageUrlOf(section, formatSlug);
  return formatsToVisit.map(readPageUrl);
};

/**
 * One format per topic, rotating through the formats so every format is seen on some topic; a topic whose turn falls
 * on a format it does not offer yet (pendingFormats) gets one it does. With E2E_ALL_FORMATS=1, every format each
 * topic offers.
 */
export const FORMAT_PATHS = LIVE_SECTIONS.flatMap(createFormatPaths);

const hasGame = ({ slug }: SectionNode) => Boolean(getGameBySection(slug));

export const GAME_SECTIONS = LIVE_SECTIONS.filter(hasGame);
