"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAtomValue } from "jotai";
import { trackInFamily, type TrackActivity } from "@/lib/analytics/activity";
import { familyOfPath } from "@/lib/analytics/activity-family";
import { useConsent, useIsLiveSite } from "@/lib/analytics/hooks";
import { describeLearner } from "@/lib/analytics/track";
import { watchActivity } from "@/lib/analytics/watch-activity";
import { getRankForXp } from "@/lib/gamification";
import { gamificationAtom } from "@/store/atoms";

/** Tells the visit-statistics service where the learner stands, so activity can be compared by rank, points and streak. */
function useLearnerProfile(isTracking: boolean) {
  const { hydrated, totalXp, streakDays, unlockedBadges, completedKeys } = useAtomValue(gamificationAtom);
  const describeProgress = () => {
    if (!isTracking || !hydrated) return;
    const { current: rank } = getRankForXp(totalXp);
    describeLearner({
      learner_rank: rank.title,
      learner_points: totalXp,
      learner_streak_days: streakDays,
      learner_badges: unlockedBadges.length,
      learner_lessons_done: completedKeys.length,
    });
  };
  useEffect(describeProgress, [isTracking, hydrated, totalXp, streakDays, unlockedBadges, completedKeys]);
}

/** Follows the visitor from page to page, on the published site and only while they allow it. */
export function ActivityTracker() {
  const pathname = usePathname();
  const isLiveSite = useIsLiveSite();
  const consent = useConsent();
  const isTracking = isLiveSite && consent === "granted";

  useLearnerProfile(isTracking);
  const followPage = () => {
    if (!isTracking) return;
    const family = familyOfPath(pathname);
    const track: TrackActivity = (action, params) => trackInFamily(family, action, params);
    return watchActivity(track);
  };
  useEffect(followPage, [isTracking, pathname]);

  return null;
}
