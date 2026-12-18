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

interface RealmCodexProps {
  readonly realm: Realm;
  readonly onPick: (id: string) => void;
}

/** The explorer's notes on the chosen realm: its land, its scope, and the quests (or the roads) it offers. */
export const RealmCodex = forwardRef<HTMLElement, RealmCodexProps>(function RealmCodex({ realm, onPick }, ref) {
  const { completedKeys } = useAtomValue(gamificationAtom);
  const { id, icon, live: isLive, part } = realm;
  const landmarkIcon = createElement(realmIcon(icon), { className: "h-6 w-6" });
  const badgeLine = `${c.stagePrefix} ${part.order} · ${isLive ? c.liveBadge : c.lockedBadge}`;
  const realmOffer = isLive ? (
    <LiveQuests realm={realm} completedKeys={completedKeys} />
  ) : (
    <LockedNeighbours realmId={id} onPick={onPick} />
  );

  return (
    <section ref={ref} id="catatan-wilayah" className={s.root()} aria-labelledby="codex-title">
      <div className={s.grid()}>
        <div className="space-y-5 lg:col-span-5">
          <CodexImage heroImage={part.heroImage} />
          <div>
            <span className={s.eyebrow()}>{c.eyebrow}</span>
            <div className="mt-2 flex items-center gap-3">
              <span className={s.icon({ live: isLive })}>{landmarkIcon}</span>
              <div>
                <span className={s.badge({ live: isLive })}>{badgeLine}</span>
                <h2 id="codex-title" className={s.title()}>
                  {part.realmName}
                </h2>
              </div>
            </div>
            <p className={s.subject()}>{part.title}</p>
            <p className={s.body()}>{part.description}</p>
          </div>
          <CodexStats realm={realm} completedKeys={completedKeys} />
        </div>

        <div className="lg:col-span-7">{realmOffer}</div>
      </div>
    </section>
  );
});
