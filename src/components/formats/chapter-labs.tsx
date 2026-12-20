"use client";

import { createElement } from "react";
import type { ChapterLabsProps, TopicLabsComponent } from "./topic-module-types";

/** One component for the labs of a whole chapter, so a chapter's labs download together and apart from the others. */
export function createChapterLabs(labsByTopic: Readonly<Record<string, TopicLabsComponent>>) {
  return function ChapterLabs({ slug, interactive }: ChapterLabsProps) {
    const { [slug]: topicLabs } = labsByTopic;
    return topicLabs ? createElement(topicLabs, { interactive }) : null;
  };
}
