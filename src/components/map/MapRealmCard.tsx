"use client";

import React, { createElement, memo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PiArrowDownBold, PiArrowRightBold } from "react-icons/pi";
import { BUTTON_TYPE, GAMIFIED, ICON_SIZES, POLITE_UPDATES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { realmIcon } from "./realm-icons";
import type { Realm } from "./world-data";
import { joinClassNames } from "@/lib/class-names";
import { realmCard as realmCardStyles } from "./MapRealmCard.styles";
import { flexBox } from "@/components/ui/recipes";

const map = pagesCopy.peta.map;
/** The old card leaves before the new one rises into its place. */
const PRESENCE_MODE = "wait";
const CARD_MOTION = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 8 },
  transition: { duration: 0.22 },
} as const;
const CLASS_NAMES = {
  progress: joinClassNames(GAMIFIED, "mt-2 sm:mt-3"),
  head: flexBox({ align: "start", gap: "3" }),
  names: "min-w-0",
  landmark: "h-5 w-5 sm:h-6 sm:w-6",
  enterLink: realmCardStyles.action({ tone: "primary" }),
  codexButton: realmCardStyles.action({ tone: "plain" }),
} as const;

interface RealmProgressProps {
  readonly isLive: boolean;
  readonly progressPercent: number;
}

/** An open realm's progress bar; a locked realm's note instead. */
function RealmProgress({ isLive, progressPercent }: RealmProgressProps) {
  if (!isLive) return <p className={realmCardStyles.meta()}>{map.lockedCardNote}</p>;
  const fillStyle = { width: `${progressPercent}%` };
  const progressLine = `${progressPercent}% ${map.progressSuffix}`;
  return (
    <div className={CLASS_NAMES.progress}>
      <div className={realmCardStyles.track()}>
        <div className={realmCardStyles.fill()} style={fillStyle} />
      </div>
      <p className={realmCardStyles.meta()}>{progressLine}</p>
    </div>
  );
}

interface EnterLinkProps {
  readonly isLive: boolean;
  readonly slug: string;
  readonly title: string;
}

/** The way into an open realm's part. */
function EnterLink({ isLive, slug, title }: EnterLinkProps) {
  if (!isLive) return null;
  const partUrl = `/${slug}/`;
  return (
    <AppLink href={partUrl} className={CLASS_NAMES.enterLink}>
      {map.enterPrefix} {title} <PiArrowRightBold className={ICON_SIZES.sm} />
    </AppLink>
  );
}

interface RealmHeadProps {
  readonly realm: Realm;
}

/** The realm's landmark, stage, name and subject. */
function RealmHead({ realm: { icon, live: isLive, part } }: RealmHeadProps) {
  const landmarkIcon = createElement(realmIcon(icon), { className: CLASS_NAMES.landmark });
  const statusLine = `${map.stagePrefix} ${part.order} · ${isLive ? map.liveStatus : map.lockedStatus}`;
  return (
    <div className={CLASS_NAMES.head}>
      <span className={realmCardStyles.icon({ live: isLive })}>{landmarkIcon}</span>
      <div className={CLASS_NAMES.names}>
        <span className={realmCardStyles.status({ live: isLive })}>{statusLine}</span>
        <h2 className={realmCardStyles.name()}>{part.realmName}</h2>
        <p className={realmCardStyles.subject()}>{part.title}</p>
      </div>
    </div>
  );
}

interface MapRealmCardProps {
  readonly realm: Realm;
  readonly progress: number;
  readonly onCodex: () => void;
}

const MapRealmCardForMapRealmCard = function ({ realm, progress, onCodex }: MapRealmCardProps) {
  const { id, live: isLive, part } = realm;
  const progressPercent = Math.round(progress * 100);

  return (
    <AnimatePresence mode={PRESENCE_MODE}>
      <motion.section key={id} aria-live={POLITE_UPDATES} {...CARD_MOTION} className={realmCardStyles.card()}>
        <RealmHead realm={realm} />
        <RealmProgress isLive={isLive} progressPercent={progressPercent} />
        <div className={realmCardStyles.actions()}>
          <EnterLink isLive={isLive} slug={part.slug} title={part.title} />
          <button type={BUTTON_TYPE} onClick={onCodex} className={CLASS_NAMES.codexButton}>
            {map.codexCta} <PiArrowDownBold className={ICON_SIZES.sm} />
          </button>
        </div>
      </motion.section>
    </AnimatePresence>
  );
};

/** The chosen realm, pinned to the bottom of the map: name, progress and the way in. */
export const MapRealmCard = memo(MapRealmCardForMapRealmCard);
