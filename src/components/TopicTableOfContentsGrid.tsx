"use client";

import React from "react";
import { useAtomValue } from "jotai";
import { compact, map, includes, startsWith, filter } from "lodash-es";
import { PiArrowRightBold } from "react-icons/pi";
import {
  FORMAT_SEQUENCE,
  PATHWAY_GROUPS,
  getSectionFormats,
  getSectionUrl,
  isFormatPending,
  type SectionNode,
} from "@/data/catalog";
import { gamificationAtom } from "@/store/atoms";
import { GAMIFIED, ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { joinClassNames } from "@/lib/class-names";
import pagesCopy from "@/data/copy/pages.json";
import { topicCardsFor, type TopicCards } from "@/data/topic-cards";
import { FormatCard } from "./topic/FormatCard";
import { PendingFormatCard } from "./topic/PendingFormatCard";
import { topicTableOfContentsGrid as otherTopicTableOfContentsGrid } from "./TopicTableOfContentsGrid.styles";
import type { FormatDefinition, FormatSlug } from "@/data/catalog/types";
import { heading } from "@/components/ui/recipes";

const { progressLabel, progressMiddle, progressSuffix, startCta: startLabel } = pagesCopy.topic;

const pairSlugWithFormat = (format: FormatDefinition): [FormatSlug, FormatDefinition] => [format.slug, format];
const FORMATS_BY_SLUG = new Map(map(FORMAT_SEQUENCE, pairSlugWithFormat));

const CLASS_NAMES = {
  groups: "space-y-12",
  group: "space-y-4",
  groupTitle: heading({ level: "2xl" }),
  progress: joinClassNames(GAMIFIED, "text-sm font-semibold"),
  progressCount: "text-secondary",
} as const;

type PathwayGroup = (typeof PATHWAY_GROUPS)[number];

interface FormatGroupProps {
  readonly group: PathwayGroup;
  readonly section: SectionNode;
  readonly completedKeys: readonly string[];
  readonly themedCards?: TopicCards;
}

const createGroupFormat = (slug: FormatSlug) => FORMATS_BY_SLUG.get(slug);

/** One group of formats (introduce, stories, reflect…) with its subtitle and cards. */
function FormatGroup({ group, section, completedKeys, themedCards }: FormatGroupProps) {
  const { key, title, subtitle, slugs } = group;
  const groupSubtitle = themedCards?.groups[key] ?? subtitle;
  const groupFormats = compact(map(slugs, createGroupFormat));
  const renderFormat = (format: FormatDefinition): React.JSX.Element => {
    if (isFormatPending(section, format.slug)) {
      return <PendingFormatCard key={format.slug} section={section} format={format} />;
    }
    const isDone = includes(completedKeys, `${section.id}:${format.slug}`);
    const ownCard = themedCards?.cards[format.slug];
    return <FormatCard key={format.slug} section={section} format={format} isDone={isDone} ownCard={ownCard} />;
  };
  const formatCards = map(groupFormats, renderFormat);
  return (
    <section className={CLASS_NAMES.group}>
      <div>
        <h2 className={CLASS_NAMES.groupTitle}>{title}</h2>
        <p className={otherTopicTableOfContentsGrid.groupSubtitle()}>{groupSubtitle}</p>
      </div>
      <div className={otherTopicTableOfContentsGrid.grid()}>{formatCards}</div>
    </section>
  );
}

interface TopicProgressProps {
  readonly section: SectionNode;
  readonly completedKeys: readonly string[];
}

/** How many of the topic's formats are done, beside the way to start. */
function TopicProgress({ section, completedKeys }: TopicProgressProps) {
  const sectionKeyPrefix = `${section.id}:`;
  const isKeyOfSection = (completionKey: string) => startsWith(completionKey, sectionKeyPrefix);
  const doneCount = filter(completedKeys, isKeyOfSection).length;
  const progressCount = `${doneCount} ${progressMiddle} ${getSectionFormats(section).length} ${progressSuffix}`;
  const landingUrl = getSectionUrl(section, "landing");
  return (
    <div className={otherTopicTableOfContentsGrid.progressBar()}>
      <div className={CLASS_NAMES.progress}>
        {progressLabel} <span className={CLASS_NAMES.progressCount}>{progressCount}</span>
      </div>
      <AppLink href={landingUrl} className={otherTopicTableOfContentsGrid.startCallToAction()}>
        {startLabel} <PiArrowRightBold className={ICON_SIZES.sm} />
      </AppLink>
    </div>
  );
}

interface TopicTableOfContentsGridProps {
  readonly section: SectionNode;
}

type GroupStackProps = React.PropsWithChildren;

const GroupStack = ({ children }: GroupStackProps) => <div className={CLASS_NAMES.groups}>{children}</div>;

export function TopicTableOfContentsGrid({ section }: TopicTableOfContentsGridProps) {
  const { completedKeys } = useAtomValue(gamificationAtom);
  const themedCards = topicCardsFor(section.slug);
  const renderGroup = (group: PathwayGroup) => (
    <FormatGroup
      key={group.title}
      group={group}
      section={section}
      completedKeys={completedKeys}
      themedCards={themedCards}
    />
  );
  const formatGroups = map(PATHWAY_GROUPS, renderGroup);

  return (
    <GroupStack>
      <TopicProgress section={section} completedKeys={completedKeys} />
      {formatGroups}
    </GroupStack>
  );
}
