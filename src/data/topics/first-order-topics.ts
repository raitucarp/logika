import type { TopicContent } from "@/data/topic-schema";
import { FIRST_ORDER_LANGUAGE_TOPICS } from "./first-order-language-topics";
import { FIRST_ORDER_CALCULUS_TOPICS } from "./first-order-calculus-topics";
import { FIRST_ORDER_COMPLETENESS_TOPICS } from "./first-order-completeness-topics";

/** Sections of the first-order logic part, chapter by chapter. */
export const FIRST_ORDER_TOPICS: Record<string, TopicContent> = {
  ...FIRST_ORDER_LANGUAGE_TOPICS,
  ...FIRST_ORDER_CALCULUS_TOPICS,
  ...FIRST_ORDER_COMPLETENESS_TOPICS,
};
