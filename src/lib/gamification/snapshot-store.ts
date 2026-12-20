/** Reads and writes the learner's progress snapshot in the browser database. */
import { isNil, map, omitBy } from "lodash-es";
import gamificationCopy from "@/data/copy/gamification.json";
import { database, LEARNER_PROFILE_ID, type CompletedPageRecord, type LearnerMetaRecord } from "@/lib/database";
import { DEFAULT_GAMIFICATION, type GamificationSnapshot } from "@/store/atoms";
import { formatPoints } from "./points";

const { activity } = gamificationCopy;
const NO_REVIEW_DAYS: readonly string[] = [];

export interface FormatCompletion {
  readonly key: string;
  readonly sectionId: string;
  readonly formatSlug: string;
  readonly snapshot: GamificationSnapshot;
  readonly newlyEarnedXp: number;
}

export function emptySnapshot(): GamificationSnapshot {
  const hydrated = true;
  return { ...DEFAULT_GAMIFICATION, hydrated };
}

export const learnerMetaOf = (snapshot: GamificationSnapshot): LearnerMetaRecord => {
  const { totalXp, streakDays, lastActiveDate, streakFreezeAvailable, unlockedBadges, challengesSolved, reviewDays } =
    snapshot;
  const id = LEARNER_PROFILE_ID;
  const interactiveChallengesSolved = challengesSolved;
  return {
    id,
    totalXp,
    streakDays,
    lastActiveDate,
    streakFreezeAvailable,
    unlockedBadges,
    interactiveChallengesSolved,
    reviewDays,
  };
};

/** What a learner who never studied has stored: the values a missing field falls back to. */
const STORED_META_FALLBACK = learnerMetaOf(DEFAULT_GAMIFICATION);

const snapshotFromStore = (
  storedMeta: LearnerMetaRecord | undefined,
  completedPages: readonly CompletedPageRecord[]
): GamificationSnapshot => {
  const presentMeta = omitBy(storedMeta, isNil);
  const learnerMeta = { ...STORED_META_FALLBACK, ...presentMeta };
  const { totalXp, streakDays, lastActiveDate, streakFreezeAvailable, unlockedBadges } = learnerMeta;
  const { interactiveChallengesSolved: challengesSolved, reviewDays = NO_REVIEW_DAYS } = learnerMeta;
  const hydrated = true;
  const completedKeys = map(completedPages, "key");
  return {
    hydrated,
    totalXp,
    streakDays,
    lastActiveDate,
    streakFreezeAvailable,
    completedKeys,
    unlockedBadges,
    challengesSolved,
    reviewDays,
  };
};

export async function readStoredSnapshot(): Promise<GamificationSnapshot> {
  if (!database) return emptySnapshot();
  const { learnerMeta, completedPages } = database;
  try {
    const storedMetaRead = learnerMeta.get(LEARNER_PROFILE_ID);
    const completedPagesRead = completedPages.toArray();
    const [storedMeta, storedPages] = await Promise.all([storedMetaRead, completedPagesRead]);
    return snapshotFromStore(storedMeta, storedPages);
  } catch {
    return emptySnapshot();
  }
}

export async function persistMeta(snapshot: GamificationSnapshot): Promise<void> {
  if (!database) return;
  const { learnerMeta } = database;
  const learnerMetaRecord = learnerMetaOf(snapshot);
  await learnerMeta.put(learnerMetaRecord);
}

/** Stores a finished format page, the snapshot it led to, and a line in the activity log. */
export async function persistFormatCompletion(formatCompletion: FormatCompletion): Promise<void> {
  if (!database) return;
  const { completedPages, activityLogs } = database;
  const { key, sectionId, formatSlug, snapshot, newlyEarnedXp } = formatCompletion;
  const completedAt = new Date().toISOString();
  const xpAwarded = formatPoints(sectionId, formatSlug);
  const completedPage = { key, sectionId, formatSlug, xpAwarded, completedAt };
  const action = `${activity.completedPrefix} ${sectionId} (${formatSlug})`;
  const xp = newlyEarnedXp;
  const createdAt = completedAt;
  const activityLog = { action, xp, createdAt };
  await completedPages.put(completedPage);
  await persistMeta(snapshot);
  await activityLogs.add(activityLog);
}
