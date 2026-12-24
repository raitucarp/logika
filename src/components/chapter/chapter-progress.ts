import { sumBy, uniq, startsWith, filter, map } from "lodash-es";
import { getSectionFormats, type ChapterNode, type SectionNode } from "@/data/catalog";

/** How far the reader is in one topic of the chapter. */
export interface TopicProgress {
  readonly section: SectionNode;
  readonly doneFormats: number;
  /** How many formats the topic offers; pending ones are left out. */
  readonly formatCount: number;
  /** From 0 (nothing read) to 1 (every format done). */
  readonly share: number;
  readonly isComplete: boolean;
}

export interface ChapterProgress {
  readonly topics: readonly TopicProgress[];
  readonly completeTopics: number;
  readonly doneFormats: number;
  readonly totalFormats: number;
}

const isLiveSection = ({ status }: SectionNode) => status === "live";

/** Completion keys read "<section id>:<format slug>"; a format counts once however often it was finished. */
const progressOfTopic =
  (completedKeys: readonly string[]) =>
  (section: SectionNode): TopicProgress => {
    const keyPrefix = `${section.id}:`;
    const isKeyOfSection = (completionKey: string) => startsWith(completionKey, keyPrefix);
    const doneFormats = uniq(filter(completedKeys, isKeyOfSection)).length;
    const formatCount = getSectionFormats(section).length;
    const share = Math.min(1, doneFormats / formatCount);
    return { section, doneFormats, formatCount, share, isComplete: share === 1 };
  };

const readDoneFormats = ({ doneFormats }: TopicProgress) => doneFormats;
const readFormatCount = ({ formatCount }: TopicProgress) => formatCount;
const isCompleteTopic = ({ isComplete }: TopicProgress) => isComplete;

/** The published topics of a chapter, each with the share of its formats the reader has finished. */
export function chapterProgressOf({ sections }: ChapterNode, completedKeys: readonly string[]): ChapterProgress {
  const topics = map(filter(sections, isLiveSection), progressOfTopic(completedKeys));
  return {
    topics,
    completeTopics: filter(topics, isCompleteTopic).length,
    doneFormats: sumBy(topics, readDoneFormats),
    totalFormats: sumBy(topics, readFormatCount),
  };
}
