"use client";

import React, { useCallback } from "react";
import { Provider, useAtom, useSetAtom } from "jotai";
import { AnimatePresence, motion } from "motion/react";
import { GiSparkles, GiMedal } from "react-icons/gi";
import { formatPointCount } from "@/lib/gamification/points";
import { gamificationAtom, themeSettingsAtom, xpToastAtom, type XpToast as XpToastState } from "@/store/atoms";
import { ICON_SIZES } from "@/components/ui/attributes";
import { iconTile } from "@/components/ui/recipes";
import gamificationCopy from "@/data/copy/gamification.json";
import { xpToast as xpToastStyles } from "./Providers.styles";
import { ActivityTracker } from "./analytics/ActivityTracker";
import { GameStarsSynchronizer } from "./GameStarsSynchronizer";
import {
  useHydrationMark,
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

interface UnlockedBadgeLineProps {
  readonly badgeName?: string;
}

/** The line naming a badge the reward unlocked, when it unlocked one. */
function UnlockedBadgeLine({ badgeName }: UnlockedBadgeLineProps) {
  if (!badgeName) return null;
  return (
    <p className={xpToastStyles.badge()}>
      {badgeUnlockedLabel} <strong>{badgeName}</strong>
    </p>
  );
}

interface XpToastProps {
  readonly toast: XpToastState;
}

/** The reward toast: points earned and any badge that came with them. */
function XpToast({ toast }: XpToastProps) {
  const { xp, title, badgeName } = toast;
  const rewardIcon = badgeName ? <GiMedal className={ICON_SIZES.lg} /> : <GiSparkles className={ICON_SIZES.lg} />;
  const pointsLine = `+${formatPointCount(xp)} ${pointsSuffix}`;
  return (
    <motion.div
      initial={TOAST_HIDDEN}
      animate={TOAST_SHOWN}
      exit={TOAST_LEAVING}
      transition={TOAST_SPRING}
      className={xpToastStyles.root()}
    >
      <div className={xpToastStyles.row()}>
        <div className={REWARD_ICON_CLASS_NAME}>{rewardIcon}</div>
        <div>
          <p className={xpToastStyles.kicker()}>{pointsLine}</p>
          <p className={xpToastStyles.title()}>{title}</p>
          <UnlockedBadgeLine badgeName={badgeName} />
        </div>
      </div>
    </motion.div>
  );
}

interface RuntimeHydratorProps {
  readonly children: React.ReactNode;
}

function RuntimeHydrator({ children }: RuntimeHydratorProps) {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const setGamification = useSetAtom(gamificationAtom);
  const [toast, setToast] = useAtom(xpToastAtom);
  const clearToast = useCallback(() => setToast(null), [setToast]);

  useStoredTheme(setTheme);
  useThemeOnDocument(theme);
  useLoadedGamification(setGamification);
  useServiceWorker();
  useToastTimeout(toast, clearToast);
  useHydrationMark();

  // AnimatePresence animates the exit of its direct child, so the toast itself must come and go here.
  const shownToast = toast ? <XpToast key={toast.id} toast={toast} /> : null;

  return (
    <>
      {children}
      <GameStarsSynchronizer />
      <ActivityTracker />
      <AnimatePresence>{shownToast}</AnimatePresence>
    </>
  );
}

export function Providers({ children }: RuntimeHydratorProps) {
  return (
    <Provider>
      <RuntimeHydrator>{children}</RuntimeHydrator>
    </Provider>
  );
}
