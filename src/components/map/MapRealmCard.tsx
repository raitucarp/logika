"use client";

import React, { createElement, memo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PiArrowDownBold, PiArrowRightBold } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { realmIcon } from "./realm-icons";
import type { Realm } from "./world-data";
import { realmCard as s } from "./MapRealmCard.styles";

const m = pagesCopy.peta.map;
const CARD_HIDDEN = { opacity: 0, y: 14 };
const CARD_SHOWN = { opacity: 1, y: 0 };
const CARD_LEAVING = { opacity: 0, y: 8 };
const CARD_TRANSITION = { duration: 0.22 };

/** An open realm's progress bar; a locked realm's note instead. */
function RealmProgress({ isLive, progressPercent }: { readonly isLive: boolean; readonly progressPercent: number }) {
  if (!isLive) return <p className={s.meta()}>{m.lockedCardNote}</p>;
  const fillStyle = { width: `${progressPercent}%` };
  const progressLine = `${progressPercent}% ${m.progressSuffix}`;
  return (
    <div className="mt-2 sm:mt-3">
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
    <AppLink href={partUrl} className={s.action({ tone: "primary" })}>
      {m.enterPrefix} {title} <PiArrowRightBold className="h-3.5 w-3.5" />
    </AppLink>
  );
}

interface MapRealmCardProps {
  readonly realm: Realm;
  readonly progress: number;
  readonly onCodex: () => void;
}

/** The chosen realm, pinned to the bottom of the map: name, progress and the way in. */
export const MapRealmCard = memo(function MapRealmCard({ realm, progress, onCodex }: MapRealmCardProps) {
  const { id, icon, live: isLive, part } = realm;
  const landmarkIcon = createElement(realmIcon(icon), { className: "h-5 w-5 sm:h-6 sm:w-6" });
  const progressPercent = Math.round(progress * 100);
  const statusLine = `${m.stagePrefix} ${part.order} · ${isLive ? m.liveStatus : m.lockedStatus}`;

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={id}
        aria-live="polite"
        initial={CARD_HIDDEN}
        animate={CARD_SHOWN}
        exit={CARD_LEAVING}
        transition={CARD_TRANSITION}
        className={s.card()}
      >
        <div className="flex items-start gap-3">
          <span className={s.icon({ live: isLive })}>{landmarkIcon}</span>
          <div className="min-w-0">
            <span className={s.status({ live: isLive })}>{statusLine}</span>
            <h2 className={s.name()}>{part.realmName}</h2>
            <p className={s.subject()}>{part.title}</p>
          </div>
        </div>

        <RealmProgress isLive={isLive} progressPercent={progressPercent} />

        <div className={s.actions()}>
          <EnterLink isLive={isLive} slug={part.slug} title={part.title} />
          <button type="button" onClick={onCodex} className={s.action({ tone: "plain" })}>
            {m.codexCta} <PiArrowDownBold className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.section>
    </AnimatePresence>
  );
});
