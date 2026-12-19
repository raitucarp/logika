"use client";

import React from "react";
import type { TopicContent } from "@/data/topic-schema";
import { container } from "@/components/ui/recipes";
import { LandingSectionCard } from "./landing/LandingSectionCard";
import { LandingHero, OpeningStory, TakeawaySummary } from "./landing/LandingParts";

const CLASS_NAMES = {
  root: container({ width: "5xl", className: "space-y-8 pt-6" }),
  sections: "space-y-6",
} as const;

/** A topic's first page: what it is about, what to remember, a story to start from, then each section. */
export function LandingFormat({ topic: { landing } }: { readonly topic: TopicContent }) {
  const { quickDemo, takeaways, sections, openingAnecdote } = landing;
  const sectionCards = sections.map((sec, idx) => <LandingSectionCard key={sec.id} sec={sec} idx={idx} />);
  return (
    <article className={CLASS_NAMES.root}>
      <LandingHero landing={landing} />
      <TakeawaySummary takeaways={takeaways} />
      <OpeningStory anecdote={openingAnecdote} quickDemo={quickDemo} />
      <div className={CLASS_NAMES.sections}>{sectionCards}</div>
    </article>
  );
}
