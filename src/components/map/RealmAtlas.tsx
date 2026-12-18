"use client";

import React, { createElement } from "react";
import { sortBy } from "lodash-es";
import { GiPadlock, GiSparkles } from "react-icons/gi";
import pagesCopy from "@/data/copy/pages.json";
import { realmIcon } from "./realm-icons";
import { REALMS, type Realm } from "./world-data";
import { realmAtlas as s } from "./RealmAtlas.styles";

const a = pagesCopy.peta.atlas;
const ORDERED = sortBy(REALMS, ({ part: { order } }) => order);

function AtlasImage({ heroImage, isLive }: { readonly heroImage?: string; readonly isLive: boolean }) {
  if (!heroImage) return null;
  return <img src={heroImage} alt="" loading="lazy" className={s.image({ live: isLive })} />;
}

/** A sparkle and "open" for a live realm, a padlock and "locked" for the rest. */
function AtlasStatus({ isLive }: { readonly isLive: boolean }) {
  const statusIcon = isLive ? <GiSparkles className="h-3 w-3" /> : <GiPadlock className="h-3 w-3" />;
  const statusLabel = isLive ? a.liveLabel : a.lockedLabel;
  return (
    <span className={s.status({ live: isLive })}>
      {statusIcon}
      {statusLabel}
    </span>
  );
}

interface AtlasCardProps {
  readonly realm: Realm;
  readonly isSelected: boolean;
  readonly onPick: (id: string) => void;
}

function AtlasCard({ realm: { id, icon, live: isLive, part }, isSelected, onPick }: AtlasCardProps) {
  const landmarkIcon = createElement(realmIcon(icon), { className: "h-5 w-5" });
  const stageLine = `${a.stagePrefix} ${part.order}`;
  const handlePick = () => onPick(id);
  return (
    <button type="button" aria-pressed={isSelected} onClick={handlePick} className={s.card({ live: isLive, selected: isSelected })}>
      <span className={s.media()}>
        <AtlasImage heroImage={part.heroImage} isLive={isLive} />
        <span className={s.icon({ live: isLive })}>{landmarkIcon}</span>
      </span>
      <span className={s.body()}>
        <span className={s.meta()}>
          <span>{stageLine}</span>
          <AtlasStatus isLive={isLive} />
        </span>
        <span className={s.name()}>{part.realmName}</span>
        <span className={s.subject()}>{part.title}</span>
      </span>
    </button>
  );
}

/** Every realm of the continent as a card; choosing one flies the map there. */
export function RealmAtlas({ selectedId, onPick }: { readonly selectedId: string; readonly onPick: (id: string) => void }) {
  const atlasCards = ORDERED.map((realm) => (
    <AtlasCard key={realm.id} realm={realm} isSelected={realm.id === selectedId} onPick={onPick} />
  ));
  return (
    <section className={s.root()} aria-labelledby="atlas-title">
      <header className="mb-8 max-w-3xl">
        <span className={s.eyebrow()}>{a.eyebrow}</span>
        <h2 id="atlas-title" className={s.title()}>
          {a.heading}
        </h2>
        <p className={s.lead()}>{a.lead}</p>
      </header>
      <div className={s.grid()}>{atlasCards}</div>
    </section>
  );
}
