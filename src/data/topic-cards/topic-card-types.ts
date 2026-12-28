import type { FormatSlug } from "@/data/catalog/types";

/** A card's own title and blurb on one topic's contents page. */
export interface TopicCard {
  /** Replaces the format name above the title, e.g. the kind of game this topic offers. */
  label?: string;
  title: string;
  description: string;
}

/**
 * Per-topic wording for the contents page: each format card names the actual piece
 * (its story, poem, game) and says what it does with this topic, and each group of
 * cards gets a subtitle in the topic's own terms. Topics without a file keep the
 * generic format wording.
 */
export interface TopicCards {
  groups: Partial<Record<string, string>>;
  cards: Partial<Record<FormatSlug, TopicCard>>;
}
