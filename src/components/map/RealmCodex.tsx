"use client";

import React, { forwardRef } from "react";
import { useAtomValue } from "jotai";
import { PiArrowRightBold, PiCheckCircleFill, PiMapPinDuotone } from "react-icons/pi";
import { FORMAT_SEQUENCE, getSectionUrl } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { gamificationAtom } from "@/store/atoms";
import { realmIcon } from "./realm-icons";
import { liveSectionsOf, neighboursOf, realmProgress, type Realm } from "./world-data";
import { realmCodex as s } from "./RealmCodex.styles";

const c = pagesCopy.peta.codex;

/** The explorer's notes on the chosen realm: its land, its scope, and the quests (or the roads) it offers. */
export const RealmCodex = forwardRef<HTMLElement, { realm: Realm; onPick: (id: string) => void }>(function RealmCodex(
  { realm, onPick },
  ref
) {
  const { completedKeys } = useAtomValue(gamificationAtom);
  const { part } = realm;
  const Icon = realmIcon(realm.icon);
  const pct = Math.round(realmProgress(part, completedKeys) * 100);
  const stats = [
    [c.landscapeLabel, part.biome],
    [c.scopeLabel, `${part.chapterCount} ${c.chapterUnit} · ${part.sectionCount} ${c.sectionUnit}`],
    ...(realm.live ? [[c.progressLabel, `${pct}%`]] : []),
  ];

  return (
    <section ref={ref} id="catatan-wilayah" className={s.root()} aria-labelledby="codex-title">
      <div className={s.grid()}>
        <div className="space-y-5 lg:col-span-5">
          {part.heroImage && <img src={part.heroImage} alt="" className={s.image()} loading="lazy" />}
          <div>
            <span className={s.eyebrow()}>{c.eyebrow}</span>
            <div className="mt-2 flex items-center gap-3">
              <span className={s.icon({ live: realm.live })}>
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <span className={s.badge({ live: realm.live })}>
                  {c.stagePrefix} {part.order} · {realm.live ? c.liveBadge : c.lockedBadge}
                </span>
                <h2 id="codex-title" className={s.title()}>{part.realmName}</h2>
              </div>
            </div>
            <p className={s.subject()}>{part.title}</p>
            <p className={s.body()}>{part.description}</p>
          </div>
          <dl className={s.stats()}>
            {stats.map(([label, value]) => (
              <div key={label} className={s.stat()}>
                <dt className={s.statLabel()}>{label}</dt>
                <dd className={s.statValue()}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7">
          {realm.live ? (
            <>
              <h3 className={s.heading()}>{c.questsHeading}</h3>
              <div className={s.quests()}>
                {liveSectionsOf(part).map((sec) => {
                  const done = completedKeys.filter((k) => k.startsWith(`${sec.id}:`)).length;
                  return (
                    <AppLink key={sec.id} href={getSectionUrl(sec)} className={s.quest()}>
                      <span className={s.questName()}>{sec.questName}</span>
                      <span className={s.questTitle()}>{sec.title}</span>
                      <span className={s.questMeta()}>
                        <span className="inline-flex items-center gap-1">
                          <PiCheckCircleFill className="h-4 w-4 text-secondary" /> {done} {c.doneMiddle} {FORMAT_SEQUENCE.length} {c.doneSuffix}
                        </span>
                        <span>
                          {c.pointsPrefix} {sec.estimatedTotalXp} {c.pointsUnit}
                        </span>
                      </span>
                    </AppLink>
                  );
                })}
              </div>
              <AppLink href={`/${part.slug}/`} className={s.enter()}>
                {c.enterPrefix} {part.title} <PiArrowRightBold className="h-4 w-4" />
              </AppLink>
            </>
          ) : (
            <>
              <p className={s.locked()}>{c.lockedNote}</p>
              <h3 className={s.heading()}>{c.neighboursHeading}</h3>
              <div className={s.neighbours()}>
                {neighboursOf(realm.id).map((n) => (
                  <button key={n.id} type="button" onClick={() => onPick(n.id)} className={s.neighbour({ live: n.live })}>
                    <PiMapPinDuotone className="h-4 w-4" /> {n.part.realmName}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
});
