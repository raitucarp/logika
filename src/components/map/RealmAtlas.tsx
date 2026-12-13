"use client";

import React from "react";
import { GiPadlock, GiSparkles } from "react-icons/gi";
import pagesCopy from "@/data/copy/pages.json";
import { realmIcon } from "./realm-icons";
import { REALMS } from "./world-data";
import { realmAtlas as s } from "./RealmAtlas.styles";

const a = pagesCopy.peta.atlas;
const ORDERED = [...REALMS].sort((x, y) => x.part.order - y.part.order);

/** Every realm of the continent as a card; choosing one flies the map there. */
export function RealmAtlas({ selectedId, onPick }: { selectedId: string; onPick: (id: string) => void }) {
  return (
    <section className={s.root()} aria-labelledby="atlas-title">
      <header className="mb-8 max-w-3xl">
        <span className={s.eyebrow()}>{a.eyebrow}</span>
        <h2 id="atlas-title" className={s.title()}>{a.heading}</h2>
        <p className={s.lead()}>{a.lead}</p>
      </header>
      <div className={s.grid()}>
        {ORDERED.map((realm) => {
          const Icon = realmIcon(realm.icon);
          return (
            <button
              key={realm.id}
              type="button"
              aria-pressed={realm.id === selectedId}
              onClick={() => onPick(realm.id)}
              className={s.card({ live: realm.live, selected: realm.id === selectedId })}
            >
              <span className={s.media()}>
                {realm.part.heroImage && <img src={realm.part.heroImage} alt="" loading="lazy" className={s.image({ live: realm.live })} />}
                <span className={s.icon({ live: realm.live })}>
                  <Icon className="h-5 w-5" />
                </span>
              </span>
              <span className={s.body()}>
                <span className={s.meta()}>
                  <span>
                    {a.stagePrefix} {realm.part.order}
                  </span>
                  <span className={s.status({ live: realm.live })}>
                    {realm.live ? <GiSparkles className="h-3 w-3" /> : <GiPadlock className="h-3 w-3" />}
                    {realm.live ? a.liveLabel : a.lockedLabel}
                  </span>
                </span>
                <span className={s.name()}>{realm.part.realmName}</span>
                <span className={s.subject()}>{realm.part.title}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
