"use client";

import React, { useCallback } from "react";
import { Provider, useAtom, useSetAtom } from "jotai";
import { AnimatePresence, motion } from "framer-motion";
import { GiSparkles, GiMedal } from "react-icons/gi";
import { formatPointCount } from "@/lib/gamification/points";
import { gamificationAtom, themeSettingsAtom, xpToastAtom, type XpToast as XpToastState } from "@/store/atoms";
import { ICON_SIZES } from "@/components/ui/attributes";
import { iconTile } from "@/components/ui/recipes";
import gamificationCopy from "@/data/copy/gamification.json";
import { xpToast as s } from "./Providers.styles";
import { ActivityTracker } from "./analytics/ActivityTracker";
import { GameStarsSync } from "./GameStarsSync";
import {
  useLoadedGamification,
  useServiceWorker,
  useStoredTheme,
  useThemeOnDocument,
  useToastTimeout,
} from "./runtime-hooks";

const { pointsSuffix, badgeUnlockedLabel } = gamificationCopy.toast;
const TOAST_HIDDEN = { opacity: 0, y: 28, scale: 0.94 };
const TOAST_SHOWN = { opacity: 1, y: 0, scale: 1 };
const TOAST_LEAVING = { opacity: 0, y: 18, scale: 0.94 };
const TOAST_SPRING = { type: "spring", stiffness: 320, damping: 24 } as const;

const REWARD_ICON_CLASS_NAME = iconTile({ tone: "gold" });

/** The line naming a badge the reward unlocked, when it unlocked one. */
function UnlockedBadgeLine({ badgeName }: { readonly badgeName?: string }) {
  if (!badgeName) return null;
  return (
    <p className={s.badge()}>
      {badgeUnlockedLabel} <strong>{badgeName}</strong>
    </p>
  );
}

/** The reward toast: points earned and any badge that came with them. */
function XpToast({ toast }: { readonly toast: XpToastState }) {
  const { xp, title, badgeName } = toast;
  const rewardIcon = badgeName ? <GiMedal className={ICON_SIZES.lg} /> : <GiSparkles className={ICON_SIZES.lg} />;
  const pointsLine = `+${formatPointCount(xp)} ${pointsSuffix}`;
  return (
    <motion.div
      initial={TOAST_HIDDEN}
      animate={TOAST_SHOWN}
      exit={TOAST_LEAVING}
      transition={TOAST_SPRING}
      className={s.root()}
    >
      <div className={s.row()}>
        <div className={REWARD_ICON_CLASS_NAME}>{rewardIcon}</div>
        <div>
          <p className={s.kicker()}>{pointsLine}</p>
          <p className={s.title()}>{title}</p>
          <UnlockedBadgeLine badgeName={badgeName} />
        </div>
      </div>
    </motion.div>
  );
}

function RuntimeHydrator({ children }: { readonly children: React.ReactNode }) {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const setGamification = useSetAtom(gamificationAtom);
  const [toast, setToast] = useAtom(xpToastAtom);
  const clearToast = useCallback(() => setToast(null), [setToast]);

  useStoredTheme(setTheme);
  useThemeOnDocument(theme);
  useLoadedGamification(setGamification);
  useServiceWorker();
  useToastTimeout(toast, clearToast);

  // AnimatePresence animates the exit of its direct child, so the toast itself must come and go here.
  const shownToast = toast ? <XpToast key={toast.id} toast={toast} /> : null;

  return (
    <>
      {children}
      <GameStarsSync />
      <ActivityTracker />
      <AnimatePresence>{shownToast}</AnimatePresence>
    </>
  );
}

export function Providers({ children }: { readonly children: React.ReactNode }) {
  return (
    <Provider>
      <RuntimeHydrator>{children}</RuntimeHydrator>
    </Provider>
  );
}
