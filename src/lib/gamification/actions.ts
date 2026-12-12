import { map } from "lodash-es";
import { match } from "ts-pattern";
import { db } from "@/lib/db";
import gamificationCopy from "@/data/copy/gamification.json";
import type { GamificationSnapshot } from "@/store/atoms";
import { BADGE_DEFINITIONS, type BadgeDefinition } from "./tiers";

export function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function emptySnapshot(): GamificationSnapshot {
  return {
    hydrated: true,
    totalXp: 0,
    streakDays: 0,
    lastActiveDate: "",
    streakFreezeAvailable: 1,
    completedKeys: [],
    unlockedBadges: [],
    challengesSolved: [],
  };
}

const daysBetween = (from: string, to: string) =>
  Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86_400_000);

function computeUpdatedStreak(lastActive: string, currentStreak: number, freezes: number) {
  const today = getTodayIso();
  const keep = (streakDays: number, streakFreezeAvailable = freezes) => ({ streakDays, streakFreezeAvailable });
  return match({ lastActive, gap: lastActive ? daysBetween(lastActive, today) : null })
    .with({ lastActive: "" }, () => keep(1))
    .with({ lastActive: today }, () => keep(Math.max(1, currentStreak)))
    .with({ gap: 1 }, () => keep(currentStreak + 1))
    .with({ gap: 2 }, () => freezes > 0, () => keep(currentStreak + 1, freezes - 1))
    .otherwise(() => keep(1));
}

/** Pure: badges the snapshot newly qualifies for, and the snapshot with them unlocked. */
function withNewBadges(draft: GamificationSnapshot) {
  const newBadges = BADGE_DEFINITIONS.filter((b) => !draft.unlockedBadges.includes(b.id) && b.check(draft));
  const snapshot = { ...draft, unlockedBadges: [...draft.unlockedBadges, ...map(newBadges, "id")] };
  return { snapshot, newBadges };
}

async function persistMeta(snap: GamificationSnapshot) {
  if (!db) return;
  await db.learnerMeta.put({
    id: "profile",
    totalXp: snap.totalXp,
    streakDays: snap.streakDays,
    lastActiveDate: snap.lastActiveDate,
    streakFreezeAvailable: snap.streakFreezeAvailable,
    unlockedBadges: snap.unlockedBadges,
    interactiveChallengesSolved: snap.challengesSolved,
  });
}

export async function loadGamificationSnapshot(): Promise<GamificationSnapshot> {
  if (!db) return emptySnapshot();
  try {
    const [meta, completed] = await Promise.all([
      db.learnerMeta.get("profile"),
      db.completedPages.toArray(),
    ]);
    return {
      hydrated: true,
      totalXp: meta?.totalXp ?? 0,
      streakDays: meta?.streakDays ?? 0,
      lastActiveDate: meta?.lastActiveDate ?? "",
      streakFreezeAvailable: meta?.streakFreezeAvailable ?? 1,
      completedKeys: completed.map((c) => c.key),
      unlockedBadges: meta?.unlockedBadges ?? [],
      challengesSolved: meta?.interactiveChallengesSolved ?? [],
    };
  } catch {
    return emptySnapshot();
  }
}

export async function recordFormatCompletion(
  current: GamificationSnapshot,
  sectionId: string,
  formatSlug: string,
  xp: number
) {
  const key = `${sectionId}:${formatSlug}`;
  if (current.completedKeys.includes(key)) {
    return { snapshot: current, newlyEarnedXp: 0, newBadges: [] as BadgeDefinition[] };
  }
  const streak = computeUpdatedStreak(current.lastActiveDate, current.streakDays, current.streakFreezeAvailable);
  const { snapshot: nextSnap, newBadges } = withNewBadges({
    ...current,
    hydrated: true,
    totalXp: current.totalXp + xp,
    ...streak,
    lastActiveDate: getTodayIso(),
    completedKeys: [...current.completedKeys, key],
  });
  if (db) {
    await db.completedPages.put({ key, sectionId, formatSlug, xpAwarded: xp, completedAt: new Date().toISOString() });
    await persistMeta(nextSnap);
    await db.activityLogs.add({ action: `${gamificationCopy.activity.completedPrefix} ${sectionId} (${formatSlug})`, xp, createdAt: new Date().toISOString() });
  }
  return { snapshot: nextSnap, newlyEarnedXp: xp, newBadges };
}

export async function recordChallengeSolved(current: GamificationSnapshot, challengeId: string, xp: number) {
  if (current.challengesSolved.includes(challengeId)) {
    return { snapshot: current, newlyEarnedXp: 0, newBadges: [] as BadgeDefinition[] };
  }
  const streak = computeUpdatedStreak(current.lastActiveDate, current.streakDays, current.streakFreezeAvailable);
  const { snapshot: nextSnap, newBadges } = withNewBadges({
    ...current,
    hydrated: true,
    totalXp: current.totalXp + xp,
    ...streak,
    lastActiveDate: getTodayIso(),
    challengesSolved: [...current.challengesSolved, challengeId],
  });
  await persistMeta(nextSnap);
  return { snapshot: nextSnap, newlyEarnedXp: xp, newBadges };
}
