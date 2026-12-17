import { match } from "ts-pattern";
import { db } from "@/lib/db";
import gamificationCopy from "@/data/copy/gamification.json";
import type { GamificationSnapshot } from "@/store/atoms";
import type { BadgeDefinition } from "./badges";
import { readGameStarsBySlug, withNewBadges } from "./badge-context";
import { formatPoints } from "./points";
import { pointsBreakdown } from "./points-earned";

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

/**
 * Points follow from progress (formats, challenges, game stars, mastery bonuses), so they are worked out again
 * on every change; badges come after, since some of them look at points.
 */
function settle(draft: GamificationSnapshot) {
  return withNewBadges({ ...draft, totalXp: pointsBreakdown(draft, readGameStarsBySlug()).total });
}

const changed = (before: GamificationSnapshot, after: GamificationSnapshot) =>
  before.totalXp !== after.totalXp || before.unlockedBadges.length !== after.unlockedBadges.length;

/** Loads progress and brings points and badges up to the current rules (new weights, imports, game stars). */
export async function loadGamificationSnapshot(): Promise<GamificationSnapshot> {
  const stored = await readStoredSnapshot();
  const { snapshot } = settle(stored);
  if (changed(stored, snapshot)) await persistMeta(snapshot);
  return snapshot;
}

/**
 * Picks up progress made outside the database, such as new game stars: earning points there counts as a
 * day of study too.
 */
export async function refreshGamification(current: GamificationSnapshot) {
  const { snapshot: settled, newBadges } = settle(current);
  const newlyEarnedXp = settled.totalXp - current.totalXp;
  if (!changed(current, settled)) return { snapshot: current, newlyEarnedXp: 0, newBadges };
  const streak =
    newlyEarnedXp > 0 ? computeUpdatedStreak(current.lastActiveDate, current.streakDays, current.streakFreezeAvailable) : null;
  const snapshot = streak ? { ...settled, ...streak, lastActiveDate: getTodayIso() } : settled;
  await persistMeta(snapshot);
  return { snapshot, newlyEarnedXp, newBadges };
}

async function readStoredSnapshot(): Promise<GamificationSnapshot> {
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

export async function recordFormatCompletion(current: GamificationSnapshot, sectionId: string, formatSlug: string) {
  const key = `${sectionId}:${formatSlug}`;
  if (current.completedKeys.includes(key)) {
    return { snapshot: current, newlyEarnedXp: 0, newBadges: [] as BadgeDefinition[] };
  }
  const streak = computeUpdatedStreak(current.lastActiveDate, current.streakDays, current.streakFreezeAvailable);
  const { snapshot: nextSnap, newBadges } = settle({
    ...current,
    hydrated: true,
    ...streak,
    lastActiveDate: getTodayIso(),
    completedKeys: [...current.completedKeys, key],
  });
  const newlyEarnedXp = nextSnap.totalXp - current.totalXp;
  if (db) {
    const at = new Date().toISOString();
    await db.completedPages.put({ key, sectionId, formatSlug, xpAwarded: formatPoints(sectionId, formatSlug), completedAt: at });
    await persistMeta(nextSnap);
    await db.activityLogs.add({ action: `${gamificationCopy.activity.completedPrefix} ${sectionId} (${formatSlug})`, xp: newlyEarnedXp, createdAt: at });
  }
  return { snapshot: nextSnap, newlyEarnedXp, newBadges };
}

export async function recordChallengeSolved(current: GamificationSnapshot, challengeId: string) {
  if (current.challengesSolved.includes(challengeId)) {
    return { snapshot: current, newlyEarnedXp: 0, newBadges: [] as BadgeDefinition[] };
  }
  const streak = computeUpdatedStreak(current.lastActiveDate, current.streakDays, current.streakFreezeAvailable);
  const { snapshot: nextSnap, newBadges } = settle({
    ...current,
    hydrated: true,
    ...streak,
    lastActiveDate: getTodayIso(),
    challengesSolved: [...current.challengesSolved, challengeId],
  });
  await persistMeta(nextSnap);
  return { snapshot: nextSnap, newlyEarnedXp: nextSnap.totalXp - current.totalXp, newBadges };
}
