import { fromPairs, map } from "lodash-es";
import { getLiveSections } from "@/data/catalog";
import type { EventParams } from "./track";

const NO_TOPIC: EventParams = {};

type LiveSection = ReturnType<typeof getLiveSections>[number];
type TopicEntry = [sectionId: string, topicParams: EventParams];

const topicEntryOf = ({ id, slug, partSlug, chapterSlug }: LiveSection): TopicEntry => {
  const topicParams = { part: partSlug, chapter: chapterSlug, topic: slug };
  return [id, topicParams];
};
const TOPIC_PARAMS: Readonly<Record<string, EventParams>> = fromPairs(map(getLiveSections(), topicEntryOf));

/** Where a topic sits, so activity can be read per part, chapter or topic. */
export const topicParamsOf = (sectionId: string): EventParams => TOPIC_PARAMS[sectionId] ?? NO_TOPIC;
