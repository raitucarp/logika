"use client";

import React, { memo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PiArrowDownBold, PiArrowRightBold } from "react-icons/pi";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { realmIcon } from "./realm-icons";
import type { Realm } from "./world-data";
import { realmCard as s } from "./MapRealmCard.styles";

const m = pagesCopy.peta.map;

/** The chosen realm, pinned to the bottom of the map: name, progress and the way in. */
export const MapRealmCard = memo(function MapRealmCard({ realm, progress, onCodex }: { realm: Realm; progress: number; onCodex: () => void }) {
  const Icon = realmIcon(realm.icon);
  const pct = Math.round(progress * 100);

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={realm.id}
        aria-live="polite"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.22 }}
        className={s.card()}
      >
        <div className="flex items-start gap-3">
          <span className={s.icon({ live: realm.live })}>
            <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>
          <div className="min-w-0">
            <span className={s.status({ live: realm.live })}>
              {m.stagePrefix} {realm.part.order} · {realm.live ? m.liveStatus : m.lockedStatus}
            </span>
            <h2 className={s.name()}>{realm.part.realmName}</h2>
            <p className={s.subject()}>{realm.part.title}</p>
          </div>
        </div>

        {realm.live ? (
          <div className="mt-2 sm:mt-3">
            <div className={s.track()}>
              <div className={s.fill()} style={{ width: `${pct}%` }} />
            </div>
            <p className={s.meta()}>
              {pct}% {m.progressSuffix}
            </p>
          </div>
        ) : (
          <p className={s.meta()}>{m.lockedCardNote}</p>
        )}

        <div className={s.actions()}>
          {realm.live && (
            <AppLink href={`/${realm.part.slug}/`} className={s.action({ tone: "primary" })}>
              {m.enterPrefix} {realm.part.title} <PiArrowRightBold className="h-3.5 w-3.5" />
            </AppLink>
          )}
          <button type="button" onClick={onCodex} className={s.action({ tone: "plain" })}>
            {m.codexCta} <PiArrowDownBold className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.section>
    </AnimatePresence>
  );
});
