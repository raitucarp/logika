import { db } from "@/lib/db";
import gamificationCopy from "@/data/copy/gamification.json";
import type { GamificationSnapshot } from "@/store/atoms";
import { getTodayIso, loadGamificationSnapshot } from "./actions";
import { readGameStarsBySlug, readSecrets, restoreLocalSignals } from "./badge-context";
import { formatPoints } from "./points";

export async function exportProgressJson(): Promise<string> {
  const snap = await loadGamificationSnapshot();
  return JSON.stringify(
    // Version 2 also carries game stars and found secrets, which live outside the database and now earn points.
    { version: 2, exportedAt: new Date().toISOString(), data: snap, games: readGameStarsBySlug(), secrets: readSecrets() },
    null,
    2
  );
}

export async function importProgressJson(raw: string): Promise<GamificationSnapshot> {
  const parsed = JSON.parse(raw);
  const data = parsed.data as GamificationSnapshot;
  if (!data || typeof data.totalXp !== "number") {
    throw new Error(gamificationCopy.backup.invalidFormat);
  }
  restoreLocalSignals(parsed.games && typeof parsed.games === "object" ? parsed.games : {}, Array.isArray(parsed.secrets) ? parsed.secrets : []);
  if (db) {
    await db.learnerMeta.put({
      id: "profile",
      totalXp: data.totalXp,
      streakDays: data.streakDays ?? 1,
      lastActiveDate: data.lastActiveDate ?? getTodayIso(),
      streakFreezeAvailable: data.streakFreezeAvailable ?? 1,
      unlockedBadges: data.unlockedBadges ?? [],
      interactiveChallengesSolved: data.challengesSolved ?? [],
    });
    const completedAt = new Date().toISOString();
    const pages = (data.completedKeys ?? [])
      .map((key) => ({ key, parts: key.split(":") }))
      .filter(({ parts: [sectionId, formatSlug] }) => Boolean(sectionId && formatSlug))
      .map(({ key, parts: [sectionId, formatSlug] }) => ({ key, sectionId, formatSlug, xpAwarded: formatPoints(sectionId, formatSlug), completedAt }));
    await db.completedPages.bulkPut(pages);
  }
  return loadGamificationSnapshot();
}
