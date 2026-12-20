"use client";

import { SET_TOPIC_MODULES } from "./topic-modules-sets";
import { RELATION_TOPIC_MODULES } from "./topic-modules-relations";
import { FUNCTION_TOPIC_MODULES } from "./topic-modules-functions";
import { SIZE_TOPIC_MODULES } from "./topic-modules-size";
import { ARITHMETIC_TOPIC_MODULES } from "./topic-modules-arithmetic";
import type { TopicModule } from "./topic-module-types";

export type { TopicModule } from "./topic-module-types";

/**
 * Code that is unique per topic (bespoke labs and animation scenes), one file per chapter.
 * Everything else about a topic lives in `data/topics/<slug>.json` and
 * `data/catalog/parts.json`. Registering a new topic = one entry in its chapter's file.
 */
export const TOPIC_MODULES: Record<string, TopicModule> = {
  ...SET_TOPIC_MODULES,
  ...RELATION_TOPIC_MODULES,
  ...FUNCTION_TOPIC_MODULES,
  ...SIZE_TOPIC_MODULES,
  ...ARITHMETIC_TOPIC_MODULES,
};

export function getTopicModule(slug: string): TopicModule | undefined {
  return TOPIC_MODULES[slug];
}
