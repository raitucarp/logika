"use client";

import React from "react";
import { compact, map, startsWith, filter } from "lodash-es";
import { PiArrowRightBold } from "react-icons/pi";
import { GAMIFIED, ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { formatPointCount, partPotential } from "@/lib/gamification/points";
import { RealmQuestCard } from "./RealmQuestCard";
import { CodexBox, CodexHeading, LockedNote, NeighbourButton, RealmPicture, StatisticsList } from "./RealmCodexPieces";
import { liveSectionsOf, neighboursOf, realmProgress, type Realm } from "./world-data";
import { realmCodex as realmCodexStyles } from "./RealmCodex.styles";
import type { SectionNode } from "@/data/catalog/types";

const copy = pagesCopy.peta.codex;

type CodexStatistic = readonly [label: string, value: string, className?: string];

/** Land and scope always; progress for an open realm; points when the realm gives any. */
const codexStatisticsOf = ({ part, live: isLive }: Realm, completedKeys: readonly string[]): CodexStatistic[] => {
  const { biome, chapterCount, sectionCount } = part;
  const progressPercent = Math.round(realmProgress(part, completedKeys) * 100);
  const potential = partPotential(part);
  return compact<CodexStatistic>([
    [copy.landscapeLabel, biome],
    [copy.scopeLabel, `${chapterCount} ${copy.chapterUnit} · ${sectionCount} ${copy.sectionUnit}`],
    isLive && [copy.progressLabel, `${progressPercent}%`, GAMIFIED],
    potential > 0 && [
      copy.worthLabel,
      `${copy.pointsPrefix} ${formatPointCount(potential)} ${copy.pointsUnit}`,
      GAMIFIED,
    ],
  ]);
};

const renderStatisticRow = ([label, value, className]: CodexStatistic) => (
  <div key={label} className={realmCodexStyles.statistic({ className })}>
    <dt className={realmCodexStyles.statisticLabel()}>{label}</dt>
    <dd className={realmCodexStyles.statisticValue()}>{value}</dd>
  </div>
);

interface CodexStatisticsProps {
  readonly realm: Realm;
  readonly completedKeys: readonly string[];
}

export function CodexStatistics({ realm, completedKeys }: CodexStatisticsProps) {
  const statisticRows = map(codexStatisticsOf(realm, completedKeys), renderStatisticRow);
  return <StatisticsList>{statisticRows}</StatisticsList>;
}

interface CodexImageProps {
  readonly heroImage?: string;
}

export function CodexImage({ heroImage }: CodexImageProps) {
  if (!heroImage) return null;
  return <RealmPicture source={heroImage} />;
}

/** An open realm's quests, each with how many formats are done, and the way into its part. */
export function LiveQuests({ realm: { part }, completedKeys }: CodexStatisticsProps) {
  const { heroImage: fallbackImage = "", slug, title } = part;
  const renderQuestCard = (section: SectionNode) => {
    const isCompletionOfSection = (completionKey: string) => startsWith(completionKey, `${section.id}:`);
    const doneCount = filter(completedKeys, isCompletionOfSection).length;
    return <RealmQuestCard key={section.id} section={section} fallbackImage={fallbackImage} done={doneCount} />;
  };
  const questCards = map(liveSectionsOf(part), renderQuestCard);
  const partUrl = `/${slug}/`;
  return (
    <>
      <CodexHeading>{copy.questsHeading}</CodexHeading>
      <CodexBox className={realmCodexStyles.quests()}>{questCards}</CodexBox>
      <AppLink href={partUrl} className={realmCodexStyles.enter()}>
        {copy.enterPrefix} {title} <PiArrowRightBold className={ICON_SIZES.md} />
      </AppLink>
    </>
  );
}

interface LockedNeighboursProps {
  readonly realmId: string;
  readonly onPick: (id: string) => void;
}

/** A locked realm's note and the roads to its neighbours. */
export function LockedNeighbours({ realmId, onPick }: LockedNeighboursProps) {
  const renderNeighbourButton = (realm: Realm) => <NeighbourButton key={realm.id} realm={realm} onPick={onPick} />;
  const neighbourButtons = map(neighboursOf(realmId), renderNeighbourButton);
  return (
    <>
      <LockedNote>{copy.lockedNote}</LockedNote>
      <CodexHeading>{copy.neighboursHeading}</CodexHeading>
      <CodexBox className={realmCodexStyles.neighbours()}>{neighbourButtons}</CodexBox>
    </>
  );
}
