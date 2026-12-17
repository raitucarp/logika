/** Writes a snapshot read from a backup file back into the browser database. */
import { flatMap, isNil, omitBy } from "lodash-es";
import { parseCompletionKey } from "@/lib/completion-key";
import { db, type CompletedPageRecord } from "@/lib/db";
import { DEFAULT_GAMIFICATION, type GamificationSnapshot } from "@/store/atoms";
import { formatPoints } from "./points";
import { learnerMetaOf } from "./snapshot-store";
import { getTodayIso } from "./streak";

/** A restored learner has studied at least once. */
const RESTORED_STREAK_DAYS = 1;

/** Fields missing from an older or hand-edited backup fall back to a learner who studied today. */
const withBackupFallbacks = (backupSnapshot: GamificationSnapshot): GamificationSnapshot => {
  const presentFields = omitBy(backupSnapshot, isNil);
  const streakDays = RESTORED_STREAK_DAYS;
  const lastActiveDate = getTodayIso();
  const backupFallback = { ...DEFAULT_GAMIFICATION, streakDays, lastActiveDate };
  return { ...backupFallback, ...presentFields };
};

const completedPagesOf = (completedKeys: readonly string[], completedAt: string): CompletedPageRecord[] =>
  flatMap(completedKeys, (key) => {
    const { sectionId, formatSlug } = parseCompletionKey(key);
    if (!sectionId || !formatSlug) return [];
    const xpAwarded = formatPoints(sectionId, formatSlug);
    return [{ key, sectionId, formatSlug, xpAwarded, completedAt }];
  });

export async function restoreSnapshot(backupSnapshot: GamificationSnapshot): Promise<void> {
  if (!db) return;
  const { learnerMeta, completedPages } = db;
  const restoredSnapshot = withBackupFallbacks(backupSnapshot);
  const { completedKeys } = restoredSnapshot;
  const learnerMetaRecord = learnerMetaOf(restoredSnapshot);
  await learnerMeta.put(learnerMetaRecord);
  const completedAt = new Date().toISOString();
  const restoredPages = completedPagesOf(completedKeys, completedAt);
  await completedPages.bulkPut(restoredPages);
}
