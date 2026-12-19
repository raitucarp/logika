"use client";

import React, { createElement } from "react";
import { sortBy } from "lodash-es";
import { GiPadlock, GiSparkles } from "react-icons/gi";
import { BUTTON_TYPE, DECORATIVE_ALT, ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { realmIcon } from "./realm-icons";
import { REALMS, type Realm } from "./world-data";
import { realmAtlas as s } from "./RealmAtlas.styles";

const a = pagesCopy.peta.atlas;
const HEADING_ID = "atlas-title";
const HEADER_CLASS_NAME = "mb-8 max-w-3xl";
const ORDERED = sortBy(REALMS, ({ part: { order } }) => order);

function AtlasImage({ heroImage, isLive }: { readonly heroImage?: string; readonly isLive: boolean }) {
  if (!heroImage) return null;
  return <img src={heroImage} alt={DECORATIVE_ALT} loading={LAZY_LOADING} className={s.image({ live: isLive })} />;
}

/** A sparkle and "open" for a live realm, a padlock and "locked" for the rest. */
function AtlasStatus({ isLive }: { readonly isLive: boolean }) {
  const StatusIcon = isLive ? GiSparkles : GiPadlock;
  const statusLabel = isLive ? a.liveLabel : a.lockedLabel;
  return (
    <span className={s.status({ live: isLive })}>
      <StatusIcon className={ICON_SIZES.xs} />
      {statusLabel}
    </span>
  );
}

interface AtlasCardProps {
  readonly realm: Realm;
  readonly isSelected: boolean;
  readonly onPick: (id: string) => void;
}

type RealmProps = Pick<AtlasCardProps, "realm">;

/** The realm's picture with its landmark on top. */
function AtlasMedia({ realm: { icon, live: isLive, part } }: RealmProps) {
  const landmarkIcon = createElement(realmIcon(icon), { className: ICON_SIZES.lg });
  return (
    <span className={s.media()}>
      <AtlasImage heroImage={part.heroImage} isLive={isLive} />
      <span className={s.icon({ live: isLive })}>{landmarkIcon}</span>
    </span>
  );
}

/** The realm's stage, status, name and subject. */
function AtlasWords({ realm: { live: isLive, part } }: RealmProps) {
  const stageLine = `${a.stagePrefix} ${part.order}`;
  return (
    <span className={s.body()}>
      <span className={s.meta()}>
        <span>{stageLine}</span>
        <AtlasStatus isLive={isLive} />
      </span>
      <span className={s.name()}>{part.realmName}</span>
      <span className={s.subject()}>{part.title}</span>
    </span>
  );
}

function AtlasCard({ realm, isSelected, onPick }: AtlasCardProps) {
  const { id, live: isLive } = realm;
  const handlePick = () => onPick(id);
  return (
    <button
      type={BUTTON_TYPE}
      aria-pressed={isSelected}
      onClick={handlePick}
      className={s.card({ live: isLive, selected: isSelected })}
    >
      <AtlasMedia realm={realm} />
      <AtlasWords realm={realm} />
    </button>
  );
}

const AtlasHeader = () => (
  <header className={HEADER_CLASS_NAME}>
    <span className={s.eyebrow()}>{a.eyebrow}</span>
    <h2 id={HEADING_ID} className={s.title()}>
      {a.heading}
    </h2>
    <p className={s.lead()}>{a.lead}</p>
  </header>
);

/** Every realm of the continent as a card; choosing one flies the map there. */
export function RealmAtlas({ selectedId, onPick }: { readonly selectedId: string; readonly onPick: (id: string) => void }) {
  const atlasCards = ORDERED.map((realm) => (
    <AtlasCard key={realm.id} realm={realm} isSelected={realm.id === selectedId} onPick={onPick} />
  ));
  return (
    <section className={s.root()} aria-labelledby={HEADING_ID}>
      <AtlasHeader />
      <div className={s.grid()}>{atlasCards}</div>
    </section>
  );
}
