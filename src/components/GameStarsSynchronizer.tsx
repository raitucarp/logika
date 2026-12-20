"use client";

import { useEffect, useRef } from "react";
import { useAtom, useSetAtom } from "jotai";
import { subscribeProgress } from "@/components/games/game-progress";
import { isProgressAllowed } from "@/lib/analytics/consent-store";
import { refreshGamification } from "@/lib/gamification";
import gamificationCopy from "@/data/copy/gamification.json";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";

/**
 * Game stars are kept by the games themselves; whenever a game saves a better result, points and badges are
 * worked out again so the stars count right away, with a toast for what they earned.
 */
export function GameStarsSynchronizer() {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const setToast = useSetAtom(xpToastAtom);
  const latestSnapshotRef = useRef(gamification);
  const setCurrent = () => {
    latestSnapshotRef.current = gamification;
  };

  useEffect(setCurrent, [gamification]);
  const recountStarsAfterSave = () => {
    const recountAfterGameSave = async () => {
      const { current: latestSnapshot } = latestSnapshotRef;
      if (!latestSnapshot.hydrated || !isProgressAllowed()) return;
      const { snapshot, newlyEarnedXp, newBadges } = await refreshGamification(latestSnapshot);
      latestSnapshotRef.current = snapshot;
      setGamification(snapshot);
      const [firstNewBadge] = newBadges;
      const hasEarnedSomething = newlyEarnedXp > 0 || newBadges.length > 0;
      if (!hasEarnedSomething) return;
      const earnedToast = {
        id: Date.now(),
        title: gamificationCopy.toast.starsTitle,
        xp: newlyEarnedXp,
        badgeName: firstNewBadge?.name,
      };
      setToast(earnedToast);
    };
    return subscribeProgress(recountAfterGameSave);
  };

  useEffect(recountStarsAfterSave, [setGamification, setToast]);

  return null;
}
