import type { TopicCards } from "./topic-card-types";
import { FIRST_ORDER_LANGUAGE_TOPIC_CARDS } from "./first-order-language-topic-cards";
import { FIRST_ORDER_CALCULUS_TOPIC_CARDS } from "./first-order-calculus-topic-cards";
import { FIRST_ORDER_COMPLETENESS_TOPIC_CARDS } from "./first-order-completeness-topic-cards";

/** Contents-page wording for the Logika Orde Pertama sections. */
export const FIRST_ORDER_TOPIC_CARDS: Record<string, TopicCards> = {
  ...FIRST_ORDER_LANGUAGE_TOPIC_CARDS,
  ...FIRST_ORDER_CALCULUS_TOPIC_CARDS,
  ...FIRST_ORDER_COMPLETENESS_TOPIC_CARDS,
};
