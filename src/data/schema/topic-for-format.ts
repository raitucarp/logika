import { pick } from "lodash-es";
import type { TopicContent } from "./topic-content";

/** What every format may read about its topic: which topic it is and where its source lives. */
const TOPIC_IDENTITY_KEYS = [
  "sectionId",
  "slug",
  "partSlug",
  "chapterSlug",
  "title",
  "originalTitle",
  "texPath",
  "githubUrl",
] as const;

type TopicIdentityKey = (typeof TOPIC_IDENTITY_KEYS)[number];

/** A topic as one format's page needs it: its identity and that format's own text, none of the other formats. */
export type TopicFor<Key extends keyof TopicContent> = Pick<TopicContent, TopicIdentityKey | Key>;

/**
 * Only what the format reads. A format page sends its topic to the browser, so the other formats' text, read on
 * other pages, would otherwise travel with every one of them.
 */
export const topicFor = <Key extends keyof TopicContent>(topic: TopicContent, key: Key): TopicFor<Key> =>
  pick(topic, [...TOPIC_IDENTITY_KEYS, key]);
