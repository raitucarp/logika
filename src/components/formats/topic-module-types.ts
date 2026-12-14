"use client";

import type { ComponentType } from "react";
import type { TopicContent } from "@/data/topic-schema";
import type { CompositionProps } from "./remotion/StageHeader";

export type Interactive = TopicContent["interactive"];

/** Code that is unique per topic: its bespoke labs and its animation scenes. */
export interface TopicModule {
  Labs: ComponentType<{ interactive: Interactive }>;
  Composition: ComponentType<CompositionProps>;
}
