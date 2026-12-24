"use client";

import type { ComponentType } from "react";
import type { TopicInteractive } from "@/data/topic-schema";

export type Interactive = TopicInteractive;

export interface TopicLabsProps {
  readonly interactive: Interactive;
}

/** The bespoke labs of one topic. */
export type TopicLabsComponent = ComponentType<TopicLabsProps>;

export interface ChapterLabsProps extends TopicLabsProps {
  /** The topic whose labs are shown. */
  readonly slug: string;
}
