"use client";

import React, { createElement, memo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PiArrowDownBold, PiArrowRightBold } from "react-icons/pi";
import { BUTTON_TYPE, GAMIFIED, ICON_SIZES, POLITE_UPDATES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { realmIcon } from "./realm-icons";
import type { Realm } from "./world-data";
import { cn } from "@/lib/utils";
import { realmCard as s } from "./MapRealmCard.styles";

const m = pagesCopy.peta.map;
/** The old card leaves before the new one rises into its place. */
const PRESENCE_MODE = "wait";
const CARD_MOTION = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 8 },
  transition: { duration: 0.22 },
} as const;
const CLASS_NAMES = {
  progress: cn(GAMIFIED, "mt-2 sm:mt-3"),
  head: "flex items-start gap-3",
  names: "min-w-0",
  landmark: "h-5 w-5 sm:h-6 sm:w-6",
  enterLink: s.action({ tone: "primary" }),
  codexButton: s.action({ tone: "plain" }),
} as const;

/** An open realm's progress bar; a locked realm's note instead. */
function RealmProgress({ isLive, progressPercent }: { readonly isLive: boolean; readonly progressPercent: number }) {
  if (!isLive) return <p className={s.meta()}>{m.lockedCardNote}</p>;
  const fillStyle = { width: `${progressPercent}%` };
  const progressLine = `${progressPercent}% ${m.progressSuffix}`;
  return (
    <div className={CLASS_NAMES.progress}>
      <div className={s.track()}>
        <div className={s.fill()} style={fillStyle} />
      </div>
      <p className={s.meta()}>{progressLine}</p>
    </div>
  );
}

/** The way into an open realm's part. */
function EnterLink({ isLive, slug, title }: { readonly isLive: boolean; readonly slug: string; readonly title: string }) {
  if (!isLive) return null;
  const partUrl = `/${slug}/`;
  return (
    <AppLink href={partUrl} className={CLASS_NAMES.enterLink}>
      {m.enterPrefix} {title} <PiArrowRightBold className={ICON_SIZES.sm} />
    </AppLink>
  );
}

/** The realm's landmark, stage, name and subject. */
function RealmHead({ realm: { icon, live: isLive, part } }: { readonly realm: Realm }) {
  const landmarkIcon = createElement(realmIcon(icon), { className: CLASS_NAMES.landmark });
  const statusLine = `${m.stagePrefix} ${part.order} · ${isLive ? m.liveStatus : m.lockedStatus}`;
  return (
    <div className={CLASS_NAMES.head}>
      <span className={s.icon({ live: isLive })}>{landmarkIcon}</span>
      <div className={CLASS_NAMES.names}>
        <span className={s.status({ live: isLive })}>{statusLine}</span>
        <h2 className={s.name()}>{part.realmName}</h2>
        <p className={s.subject()}>{part.title}</p>
      </div>
    </div>
  );
}

interface MapRealmCardProps {
  readonly realm: Realm;
  readonly progress: number;
  readonly onCodex: () => void;
}

/** The chosen realm, pinned to the bottom of the map: name, progress and the way in. */
export const MapRealmCard = memo(function MapRealmCard({ realm, progress, onCodex }: MapRealmCardProps) {
  const { id, live: isLive, part } = realm;
  const progressPercent = Math.round(progress * 100);

  return (
    <AnimatePresence mode={PRESENCE_MODE}>
      <motion.section key={id} aria-live={POLITE_UPDATES} {...CARD_MOTION} className={s.card()}>
        <RealmHead realm={realm} />
        <RealmProgress isLive={isLive} progressPercent={progressPercent} />
        <div className={s.actions()}>
          <EnterLink isLive={isLive} slug={part.slug} title={part.title} />
          <button type={BUTTON_TYPE} onClick={onCodex} className={CLASS_NAMES.codexButton}>
            {m.codexCta} <PiArrowDownBold className={ICON_SIZES.sm} />
          </button>
        </div>
      </motion.section>
    </AnimatePresence>
  );
});
