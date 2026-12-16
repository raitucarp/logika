import { db } from "@/lib/db";
import { getFormatBySlug } from "@/data/catalog";
import gamificationCopy from "@/data/copy/gamification.json";
import type { GamificationSnapshot } from "@/store/atoms";
import { getTodayIso, loadGamificationSnapshot } from "./actions";

export async function exportProgressJson(): Promise<string> {
  const snap = await loadGamificationSnapshot();
  return JSON.stringify(
    { version: 1, exportedAt: new Date().toISOString(), data: snap },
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
      .map(({ key, parts: [sectionId, formatSlug] }) => ({ key, sectionId, formatSlug, xpAwarded: getFormatBySlug(formatSlug)?.xp ?? 0, completedAt }));
    await db.completedPages.bulkPut(pages);
  }
  return loadGamificationSnapshot();
}
