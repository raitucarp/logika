import { defaultTo, flatMap, map, nth, some } from "lodash-es";
import { OPENLOGIC_PARTS, type ChapterNode, type PartNode, type SectionNode } from "./catalog";
import pagesCopy from "./copy/pages.json";

/**
 * "Pratinjau": a published topic whose text is complete while its pictures are still being painted (`pendingImages`).
 * Its status stays "live", so routes, the sitemap and search treat it like any other topic.
 */

type PreviewFlag = Pick<SectionNode, "pendingImages">;
type ChapterSections = Pick<ChapterNode, "sections">;
type PartChapters = Pick<PartNode, "chapters">;

/** A topic and the part it belongs to. */
export interface TopicPlace {
  readonly part: PartNode;
  readonly section: SectionNode;
}

/** Whether the topic is published as a preview: full text, pictures to follow. */
export const isSectionPreview = ({ pendingImages }: PreviewFlag): boolean => pendingImages === true;

/** Whether any topic of the chapter is still a preview. */
export const isChapterPreview = ({ sections }: ChapterSections): boolean => some(sections, isSectionPreview);

/** Whether any chapter of the part still has a preview topic. */
export const isPartPreview = ({ chapters }: PartChapters): boolean => some(chapters, isChapterPreview);

/** Where a picture of a topic lives: `/images/<topic slug>/<name>.webp`. */
const TOPIC_PICTURE_PATH = /^\/images\/([^/]+)\//;
const TOPIC_SLUG_GROUP = 1;
const FALLBACK_HERO = pagesCopy.part.fallbackImage;

/** The topic slug a picture's address names, or undefined for a picture outside any topic folder. */
export const topicSlugOfPicture = (source: string): string | undefined =>
  nth(TOPIC_PICTURE_PATH.exec(source) ?? [], TOPIC_SLUG_GROUP);

/** Looks topics up by slug, and tells which picture to show in place of a preview topic's missing one. */
export interface PreviewLookup {
  readonly findTopicBySlug: (topicSlug: string) => TopicPlace | undefined;
  readonly isTopicSlugPreview: (topicSlug: string) => boolean;
  /** The part's hero to show in place of a preview topic's picture; undefined when the picture is there to show. */
  readonly previewStandInOf: (source?: string) => string | undefined;
}

/** Builds the lookup over a catalogue; tests hand it a made-up one. */
export function createPreviewLookup(parts: readonly PartNode[]): PreviewLookup {
  const placesOfPart = (part: PartNode) => {
    const placeOfSection = (section: SectionNode): [string, TopicPlace] => [section.slug, { part, section }];
    const placesOfChapter = ({ sections }: ChapterNode) => map(sections, placeOfSection);
    return flatMap(part.chapters, placesOfChapter);
  };
  const topicPlaces: ReadonlyMap<string, TopicPlace> = new Map(flatMap(parts, placesOfPart));
  const findTopicBySlug = (topicSlug: string) => topicPlaces.get(topicSlug);
  const isTopicSlugPreview = (topicSlug: string) => {
    const place = findTopicBySlug(topicSlug);
    return place !== undefined && isSectionPreview(place.section);
  };
  const previewStandInOf = (source = "") => {
    const topicSlug = topicSlugOfPicture(source);
    const place = topicSlug === undefined ? undefined : findTopicBySlug(topicSlug);
    if (!place || !isSectionPreview(place.section)) return undefined;
    return defaultTo(place.part.heroImage, FALLBACK_HERO);
  };
  return { findTopicBySlug, isTopicSlugPreview, previewStandInOf };
}

export const { findTopicBySlug, isTopicSlugPreview, previewStandInOf } = createPreviewLookup(OPENLOGIC_PARTS);
