"use client";

import React, { createElement } from "react";
import { sortBy, map } from "lodash-es";
import { GiPadlock, GiSparkles } from "react-icons/gi";
import { BUTTON_TYPE, DECORATIVE_ALT, ICON_SIZES, LAZY_LOADING } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { realmIcon } from "./realm-icons";
import { REALMS, type Realm } from "./world-data";
import { realmAtlas as realmAtlasStyles } from "./RealmAtlas.styles";
import { SiteImage } from "@/components/ui/SiteImage";

const atlas = pagesCopy.peta.atlas;
const HEADING_ID = "atlas-title";
const HEADER_CLASS_NAME = "mb-8 max-w-3xl";

const readOrder = ({ part: { order } }: Realm) => order;
const ORDERED = sortBy(REALMS, readOrder);

interface AtlasImageProps {
  readonly heroImage?: string;
  readonly isLive: boolean;
}

function AtlasImage({ heroImage, isLive }: AtlasImageProps) {
  if (!heroImage) return null;
  return (
    <SiteImage
      source={heroImage}
      fallbackAlt={DECORATIVE_ALT}
      loading={LAZY_LOADING}
      className={realmAtlasStyles.image({ live: isLive })}
    />
  );
}

interface AtlasStatusProps {
  readonly isLive: boolean;
}

/** A sparkle and "open" for a live realm, a padlock and "locked" for the rest. */
function AtlasStatus({ isLive }: AtlasStatusProps) {
  const StatusIcon = isLive ? GiSparkles : GiPadlock;
  const statusLabel = isLive ? atlas.liveLabel : atlas.lockedLabel;
  return (
    <span className={realmAtlasStyles.status({ live: isLive })}>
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
    <span className={realmAtlasStyles.media()}>
      <AtlasImage heroImage={part.heroImage} isLive={isLive} />
      <span className={realmAtlasStyles.icon({ live: isLive })}>{landmarkIcon}</span>
    </span>
  );
}

/** The realm's stage, status, name and subject. */
function AtlasWords({ realm: { live: isLive, part } }: RealmProps) {
  const stageLine = `${atlas.stagePrefix} ${part.order}`;
  return (
    <span className={realmAtlasStyles.body()}>
      <span className={realmAtlasStyles.meta()}>
        <span>{stageLine}</span>
        <AtlasStatus isLive={isLive} />
      </span>
      <span className={realmAtlasStyles.name()}>{part.realmName}</span>
      <span className={realmAtlasStyles.subject()}>{part.title}</span>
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
      className={realmAtlasStyles.card({ live: isLive, selected: isSelected })}
    >
      <AtlasMedia realm={realm} />
      <AtlasWords realm={realm} />
    </button>
  );
}

const AtlasHeader = () => (
  <header className={HEADER_CLASS_NAME}>
    <span className={realmAtlasStyles.eyebrow()}>{atlas.eyebrow}</span>
    <h2 id={HEADING_ID} className={realmAtlasStyles.title()}>
      {atlas.heading}
    </h2>
    <p className={realmAtlasStyles.lead()}>{atlas.lead}</p>
  </header>
);

interface RealmAtlasProps {
  readonly selectedId: string;
  readonly onPick: (id: string) => void;
}

type WrapperProps = React.PropsWithChildren;

const AtlasSection = ({ children }: WrapperProps) => (
  <section className={realmAtlasStyles.root()} aria-labelledby={HEADING_ID}>
    {children}
  </section>
);

const AtlasGrid = ({ children }: WrapperProps) => <div className={realmAtlasStyles.grid()}>{children}</div>;

/** Every realm of the continent as a card; choosing one flies the map there. */
export function RealmAtlas({ selectedId, onPick }: RealmAtlasProps) {
  const renderAtlasCard = (realm: Realm) => (
    <AtlasCard key={realm.id} realm={realm} isSelected={realm.id === selectedId} onPick={onPick} />
  );
  const atlasCards = map(ORDERED, renderAtlasCard);
  return (
    <AtlasSection>
      <AtlasHeader />
      <AtlasGrid>{atlasCards}</AtlasGrid>
    </AtlasSection>
  );
}
