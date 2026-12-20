"use client";

import React, { createElement, forwardRef } from "react";
import { useAtomValue } from "jotai";
import pagesCopy from "@/data/copy/pages.json";
import { gamificationAtom } from "@/store/atoms";
import { realmIcon } from "./realm-icons";
import { CodexImage, CodexStatistics, LiveQuests, LockedNeighbours } from "./RealmCodexParts";
import type { Realm } from "./world-data";
import { realmCodex as realmCodexStyles } from "./RealmCodex.styles";

const copy = pagesCopy.peta.codex;
/** The section can be linked to directly, so its id is part of the page's address. */
const SECTION_ID = "catatan-wilayah";
const HEADING_ID = "codex-title";
const CLASS_NAMES = {
  notes: "space-y-5 lg:col-span-5",
  offer: "lg:col-span-7",
  nameRow: "mt-2 flex items-center gap-3",
  landmark: "h-6 w-6",
} as const;

interface RealmCodexProps {
  readonly realm: Realm;
  readonly onPick: (id: string) => void;
}

/** The realm's landmark, stage, name, subject and description. */
function CodexIntro({ realm: { icon, live: isLive, part } }: Pick<RealmCodexProps, "realm">) {
  const landmarkIcon = createElement(realmIcon(icon), { className: CLASS_NAMES.landmark });
  const badgeLine = `${copy.stagePrefix} ${part.order} · ${isLive ? copy.liveBadge : copy.lockedBadge}`;
  return (
    <div>
      <span className={realmCodexStyles.eyebrow()}>{copy.eyebrow}</span>
      <div className={CLASS_NAMES.nameRow}>
        <span className={realmCodexStyles.icon({ live: isLive })}>{landmarkIcon}</span>
        <div>
          <span className={realmCodexStyles.badge({ live: isLive })}>{badgeLine}</span>
          <h2 id={HEADING_ID} className={realmCodexStyles.title()}>
            {part.realmName}
          </h2>
        </div>
      </div>
      <p className={realmCodexStyles.subject()}>{part.title}</p>
      <p className={realmCodexStyles.body()}>{part.description}</p>
    </div>
  );
}

const RealmCodexForRealmCodex = function ({ realm, onPick }: RealmCodexProps, ref: React.ForwardedRef<HTMLElement>) {
  const { completedKeys } = useAtomValue(gamificationAtom);
  const { id, live: isLive, part } = realm;
  const realmOffer = isLive ? (
    <LiveQuests realm={realm} completedKeys={completedKeys} />
  ) : (
    <LockedNeighbours realmId={id} onPick={onPick} />
  );

  return (
    <section ref={ref} id={SECTION_ID} className={realmCodexStyles.root()} aria-labelledby={HEADING_ID}>
      <div className={realmCodexStyles.grid()}>
        <div className={CLASS_NAMES.notes}>
          <CodexImage heroImage={part.heroImage} />
          <CodexIntro realm={realm} />
          <CodexStatistics realm={realm} completedKeys={completedKeys} />
        </div>

        <div className={CLASS_NAMES.offer}>{realmOffer}</div>
      </div>
    </section>
  );
};

/** The explorer's notes on the chosen realm: its land, its scope, and the quests (or the roads) it offers. */
export const RealmCodex = forwardRef<HTMLElement, RealmCodexProps>(RealmCodexForRealmCodex);
