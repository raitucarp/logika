"use client";

import { useEffect, useRef } from "react";
import { useAtom, useSetAtom } from "jotai";
import { subscribeProgress } from "@/components/games/game-progress";
import { refreshGamification } from "@/lib/gamification";
import gamificationCopy from "@/data/copy/gamification.json";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";

/**
 * Game stars are kept by the games themselves; whenever a game saves a better result, points and badges are
 * worked out again so the stars count right away, with a toast for what they earned.
 */
export function GameStarsSync() {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const setToast = useSetAtom(xpToastAtom);
  const latest = useRef(gamification);

  useEffect(() => {
    latest.current = gamification;
  }, [gamification]);

  useEffect(
    () =>
      subscribeProgress(async () => {
        if (!latest.current.hydrated) return;
        const res = await refreshGamification(latest.current);
        latest.current = res.snapshot;
        setGamification(res.snapshot);
        if (res.newlyEarnedXp <= 0 && res.newBadges.length === 0) return;
        setToast({
          id: Date.now(),
          title: gamificationCopy.toast.starsTitle,
          xp: res.newlyEarnedXp,
          badgeName: res.newBadges[0]?.name,
        });
      }),
    [setGamification, setToast],
  );

  return null;
}
