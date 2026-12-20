"use client";

import React from "react";
import { compact } from "lodash-es";
import { PiArrowRightBold, PiMapPinDuotone } from "react-icons/pi";
import { BUTTON_TYPE, DECORATIVE_ALT, GAMIFIED, ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { formatPointCount, partPotential } from "@/lib/gamification/points";
import { RealmQuestCard } from "./RealmQuestCard";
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
  const statisticRows = codexStatisticsOf(realm, completedKeys).map(renderStatisticRow);
  return <dl className={realmCodexStyles.statistics()}>{statisticRows}</dl>;
}

interface CodexImageProps {
  readonly heroImage?: string;
}

export function CodexImage({ heroImage }: CodexImageProps) {
  if (!heroImage) return null;
  return <img src={heroImage} alt={DECORATIVE_ALT} className={realmCodexStyles.image()} loading={LAZY_LOADING} />;
}

/** An open realm's quests, each with how many formats are done, and the way into its part. */
export function LiveQuests({ realm: { part }, completedKeys }: CodexStatisticsProps) {
  const { heroImage: fallbackImage = "", slug, title } = part;
  const renderQuestCard = (section: SectionNode) => {
    const isCompletionOfSection = (completionKey: string) => completionKey.startsWith(`${section.id}:`);
    const doneCount = completedKeys.filter(isCompletionOfSection).length;
    return <RealmQuestCard key={section.id} section={section} fallbackImage={fallbackImage} done={doneCount} />;
  };
  const questCards = liveSectionsOf(part).map(renderQuestCard);
  const partUrl = `/${slug}/`;
  return (
    <>
      <h3 className={realmCodexStyles.heading()}>{copy.questsHeading}</h3>
      <div className={realmCodexStyles.quests()}>{questCards}</div>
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
  const renderNeighbourButton = ({ id, live: isLive, part }: Realm) => {
    const handlePick = () => onPick(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={handlePick} className={realmCodexStyles.neighbour({ live: isLive })}>
        <PiMapPinDuotone className={ICON_SIZES.md} /> {part.realmName}
      </button>
    );
  };
  const neighbourButtons = neighboursOf(realmId).map(renderNeighbourButton);
  return (
    <>
      <p className={realmCodexStyles.locked()}>{copy.lockedNote}</p>
      <h3 className={realmCodexStyles.heading()}>{copy.neighboursHeading}</h3>
      <div className={realmCodexStyles.neighbours()}>{neighbourButtons}</div>
    </>
  );
}
