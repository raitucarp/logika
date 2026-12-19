"use client";

import React, { createElement, forwardRef } from "react";
import { useAtomValue } from "jotai";
import pagesCopy from "@/data/copy/pages.json";
import { gamificationAtom } from "@/store/atoms";
import { realmIcon } from "./realm-icons";
import { CodexImage, CodexStats, LiveQuests, LockedNeighbours } from "./RealmCodexParts";
import type { Realm } from "./world-data";
import { realmCodex as s } from "./RealmCodex.styles";

const c = pagesCopy.peta.codex;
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
  const badgeLine = `${c.stagePrefix} ${part.order} · ${isLive ? c.liveBadge : c.lockedBadge}`;
  return (
    <div>
      <span className={s.eyebrow()}>{c.eyebrow}</span>
      <div className={CLASS_NAMES.nameRow}>
        <span className={s.icon({ live: isLive })}>{landmarkIcon}</span>
        <div>
          <span className={s.badge({ live: isLive })}>{badgeLine}</span>
          <h2 id={HEADING_ID} className={s.title()}>
            {part.realmName}
          </h2>
        </div>
      </div>
      <p className={s.subject()}>{part.title}</p>
      <p className={s.body()}>{part.description}</p>
    </div>
  );
}

/** The explorer's notes on the chosen realm: its land, its scope, and the quests (or the roads) it offers. */
export const RealmCodex = forwardRef<HTMLElement, RealmCodexProps>(function RealmCodex({ realm, onPick }, ref) {
  const { completedKeys } = useAtomValue(gamificationAtom);
  const { id, live: isLive, part } = realm;
  const realmOffer = isLive ? (
    <LiveQuests realm={realm} completedKeys={completedKeys} />
  ) : (
    <LockedNeighbours realmId={id} onPick={onPick} />
  );

  return (
    <section ref={ref} id={SECTION_ID} className={s.root()} aria-labelledby={HEADING_ID}>
      <div className={s.grid()}>
        <div className={CLASS_NAMES.notes}>
          <CodexImage heroImage={part.heroImage} />
          <CodexIntro realm={realm} />
          <CodexStats realm={realm} completedKeys={completedKeys} />
        </div>

        <div className={CLASS_NAMES.offer}>{realmOffer}</div>
      </div>
    </section>
  );
});
