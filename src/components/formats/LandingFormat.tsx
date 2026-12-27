"use client";

import React from "react";
import type { TopicFor } from "@/data/topic-schema";
import { container } from "@/components/ui/recipes";
import { LandingSectionCard } from "./landing/LandingSectionCard";
import { LandingHero, OpeningStory, TakeawaySummary } from "./landing/LandingParts";
import type { LandingSectionBlock } from "@/data/schema/format-items";
import { map } from "lodash-es";
import { Article, Box } from "@/components/ui/Blocks";

const CLASS_NAMES = {
  root: container({ width: "5xl", className: "space-y-8 pt-6" }),
  sections: "space-y-6",
} as const;

const renderSectionCard = (section: LandingSectionBlock, index: number) => (
  <LandingSectionCard key={section.id} section={section} index={index} />
);

interface LandingFormatProps {
  readonly topic: TopicFor<"landing">;
}

/** A topic's first page: what it is about, what to remember, a story to start from, then each section. */
export function LandingFormat({ topic: { landing } }: LandingFormatProps) {
  const { quickDemo, takeaways, sections, openingAnecdote } = landing;
  const sectionCards = map(sections, renderSectionCard);
  return (
    <Article className={CLASS_NAMES.root}>
      <LandingHero landing={landing} />
      <TakeawaySummary takeaways={takeaways} />
      <OpeningStory anecdote={openingAnecdote} quickDemo={quickDemo} />
      <Box className={CLASS_NAMES.sections}>{sectionCards}</Box>
    </Article>
  );
}
