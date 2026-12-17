"use client";

import React from "react";
import { useAtomValue } from "jotai";
import { compact } from "lodash-es";
import { PiArrowRightBold } from "react-icons/pi";
import { FORMAT_SEQUENCE, PATHWAY_GROUPS, getSectionUrl, type SectionNode } from "@/data/catalog";
import { gamificationAtom } from "@/store/atoms";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { topicCardsFor, type TopicCards } from "@/data/topic-cards";
import { FormatCard } from "./topic/FormatCard";
import { topicTocGrid as s } from "./TopicTocGrid.styles";

const { progressLabel, progressMiddle, progressSuffix, startCta } = pagesCopy.topic;
const FORMATS_BY_SLUG = new Map(FORMAT_SEQUENCE.map((format) => [format.slug, format]));

type PathwayGroup = (typeof PATHWAY_GROUPS)[number];

interface FormatGroupProps {
  readonly group: PathwayGroup;
  readonly section: SectionNode;
  readonly completedKeys: readonly string[];
  readonly themedCards?: TopicCards;
}

/** One group of formats (introduce, stories, reflect…) with its subtitle and cards. */
function FormatGroup({ group, section, completedKeys, themedCards }: FormatGroupProps) {
  const { key, title, subtitle, slugs } = group;
  const groupSubtitle = themedCards?.groups[key] ?? subtitle;
  const groupFormats = compact(slugs.map((slug) => FORMATS_BY_SLUG.get(slug)));
  const formatCards = groupFormats.map((format) => {
    const isDone = completedKeys.includes(`${section.id}:${format.slug}`);
    const ownCard = themedCards?.cards[format.slug];
    return <FormatCard key={format.slug} section={section} format={format} isDone={isDone} ownCard={ownCard} />;
  });
  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-bold">{title}</h2>
        <p className={s.groupSubtitle()}>{groupSubtitle}</p>
      </div>
      <div className={s.grid()}>{formatCards}</div>
    </section>
  );
}

export function TopicTocGrid({ section }: { readonly section: SectionNode }) {
  const { completedKeys } = useAtomValue(gamificationAtom);
  const sectionKeyPrefix = `${section.id}:`;
  const doneCount = completedKeys.filter((completionKey) => completionKey.startsWith(sectionKeyPrefix)).length;
  const progressCount = `${doneCount} ${progressMiddle} ${FORMAT_SEQUENCE.length} ${progressSuffix}`;
  const landingUrl = getSectionUrl(section, "landing");
  const themedCards = topicCardsFor(section.slug);
  const formatGroups = PATHWAY_GROUPS.map((group) => (
    <FormatGroup key={group.title} group={group} section={section} completedKeys={completedKeys} themedCards={themedCards} />
  ));

  return (
    <div className="space-y-12">
      <div className={s.progressBar()}>
        <div className="text-sm font-semibold">
          {progressLabel} <span className="text-secondary">{progressCount}</span>
        </div>
        <AppLink href={landingUrl} className={s.startCta()}>
          {startCta} <PiArrowRightBold className="h-3.5 w-3.5" />
        </AppLink>
      </div>
      {formatGroups}
    </div>
  );
}
