"use client";

import React from "react";
import { compact } from "lodash-es";
import { PiArrowRightBold, PiMapPinDuotone } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { formatPointCount, partPotential } from "@/lib/gamification/points";
import { RealmQuestCard } from "./RealmQuestCard";
import { liveSectionsOf, neighboursOf, realmProgress, type Realm } from "./world-data";
import { realmCodex as s } from "./RealmCodex.styles";

const c = pagesCopy.peta.codex;

type CodexStat = readonly [label: string, value: string];

/** Land and scope always; progress for an open realm; points when the realm gives any. */
const codexStatsOf = ({ part, live: isLive }: Realm, completedKeys: readonly string[]): CodexStat[] => {
  const { biome, chapterCount, sectionCount } = part;
  const progressPercent = Math.round(realmProgress(part, completedKeys) * 100);
  const potential = partPotential(part);
  return compact<CodexStat>([
    [c.landscapeLabel, biome],
    [c.scopeLabel, `${chapterCount} ${c.chapterUnit} · ${sectionCount} ${c.sectionUnit}`],
    isLive && [c.progressLabel, `${progressPercent}%`],
    potential > 0 && [c.worthLabel, `${c.pointsPrefix} ${formatPointCount(potential)} ${c.pointsUnit}`],
  ]);
};

export function CodexStats({ realm, completedKeys }: { readonly realm: Realm; readonly completedKeys: readonly string[] }) {
  const statRows = codexStatsOf(realm, completedKeys).map(([label, value]) => (
    <div key={label} className={s.stat()}>
      <dt className={s.statLabel()}>{label}</dt>
      <dd className={s.statValue()}>{value}</dd>
    </div>
  ));
  return <dl className={s.stats()}>{statRows}</dl>;
}

export function CodexImage({ heroImage }: { readonly heroImage?: string }) {
  if (!heroImage) return null;
  return <img src={heroImage} alt="" className={s.image()} loading="lazy" />;
}

/** An open realm's quests, each with how many formats are done, and the way into its part. */
export function LiveQuests({ realm: { part }, completedKeys }: { readonly realm: Realm; readonly completedKeys: readonly string[] }) {
  const { heroImage, slug, title } = part;
  const questCards = liveSectionsOf(part).map((section) => {
    const doneCount = completedKeys.filter((completionKey) => completionKey.startsWith(`${section.id}:`)).length;
    return <RealmQuestCard key={section.id} sec={section} fallbackImg={heroImage ?? ""} done={doneCount} />;
  });
  const partUrl = `/${slug}/`;
  return (
    <>
      <h3 className={s.heading()}>{c.questsHeading}</h3>
      <div className={s.quests()}>{questCards}</div>
      <AppLink href={partUrl} className={s.enter()}>
        {c.enterPrefix} {title} <PiArrowRightBold className="h-4 w-4" />
      </AppLink>
    </>
  );
}

/** A locked realm's note and the roads to its neighbours. */
export function LockedNeighbours({ realmId, onPick }: { readonly realmId: string; readonly onPick: (id: string) => void }) {
  const neighbourButtons = neighboursOf(realmId).map(({ id, live: isLive, part }) => {
    const handlePick = () => onPick(id);
    return (
      <button key={id} type="button" onClick={handlePick} className={s.neighbour({ live: isLive })}>
        <PiMapPinDuotone className="h-4 w-4" /> {part.realmName}
      </button>
    );
  });
  return (
    <>
      <p className={s.locked()}>{c.lockedNote}</p>
      <h3 className={s.heading()}>{c.neighboursHeading}</h3>
      <div className={s.neighbours()}>{neighbourButtons}</div>
    </>
  );
}
