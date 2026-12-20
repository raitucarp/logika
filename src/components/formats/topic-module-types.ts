"use client";

import type { ComponentType } from "react";
import type { TopicContent } from "@/data/topic-schema";

export type Interactive = TopicContent["interactive"];

export interface TopicLabsProps {
  readonly interactive: Interactive;
}

/** The bespoke labs of one topic. */
export type TopicLabsComponent = ComponentType<TopicLabsProps>;

export interface ChapterLabsProps extends TopicLabsProps {
  /** The topic whose labs are shown. */
  readonly slug: string;
}
