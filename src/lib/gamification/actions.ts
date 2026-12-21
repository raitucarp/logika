import { isProgressAllowed } from "@/lib/analytics/consent-store";
import { trackEvents } from "@/lib/analytics/track";
import { toCompletionKey } from "@/lib/completion-key";
import type { GamificationSnapshot } from "@/store/atoms";
import type { BadgeDefinition } from "./badges";
import { readGameStarsBySlug, withNewBadges, type BadgeUnlock } from "./badge-context";
import { pointsBreakdown } from "./points-earned";
import { eventsBetween } from "./progress-events";
import { persistFormatCompletion, persistMeta, readStoredSnapshot } from "./snapshot-store";
import { computeUpdatedStreak, getTodayIsometric } from "./streak";

export { getTodayIsometric } from "./streak";

export interface GamificationUpdate {
  readonly snapshot: GamificationSnapshot;
  readonly newlyEarnedXp: number;
  readonly newBadges: readonly BadgeDefinition[];
}

const NO_NEW_BADGES: readonly BadgeDefinition[] = [];

/**
 * Points follow from progress (formats, challenges, game stars, mastery bonuses), so they are worked out again
 * on every change; badges come after, since some of them look at points.
 */
function settle(draft: GamificationSnapshot): BadgeUnlock {
  const gameStarsBySlug = readGameStarsBySlug();
  const { total: totalXp } = pointsBreakdown(draft, gameStarsBySlug);
  const pointedDraft = { ...draft, totalXp };
  return withNewBadges(pointedDraft);
}

const xpGainedFrom = (before: GamificationSnapshot, after: GamificationSnapshot) => {
  const { totalXp: xpBefore } = before;
  const { totalXp: xpAfter } = after;
  return xpAfter - xpBefore;
};

const hasChanged = (before: GamificationSnapshot, after: GamificationSnapshot) => {
  const { unlockedBadges: badgesBefore } = before;
  const { unlockedBadges: badgesAfter } = after;
  return xpGainedFrom(before, after) !== 0 || badgesBefore.length !== badgesAfter.length;
};

const unchangedUpdate = (snapshot: GamificationSnapshot): GamificationUpdate => {
  const newlyEarnedXp = 0;
  const newBadges = NO_NEW_BADGES;
  return { snapshot, newlyEarnedXp, newBadges };
};

/** Tells the visit-statistics service, when the visitor allows it, what this step of progress brought. */
const reportProgress = (before: GamificationSnapshot, after: GamificationSnapshot) =>
  trackEvents(eventsBetween(before, after));

/** Studying today counts toward the streak. */
const withStudyToday = (snapshot: GamificationSnapshot): GamificationSnapshot => {
  const streakState = computeUpdatedStreak(snapshot);
  const lastActiveDate = getTodayIsometric();
  return { ...snapshot, ...streakState, lastActiveDate };
};

/** Loads progress and brings points and badges up to the current rules (new weights, imports, game stars). */
export async function loadGamificationSnapshot(): Promise<GamificationSnapshot> {
  const storedSnapshot = await readStoredSnapshot();
  const { snapshot } = settle(storedSnapshot);
  if (hasChanged(storedSnapshot, snapshot)) await persistMeta(snapshot);
  return snapshot;
}

/**
 * Picks up progress made outside the database, such as new game stars: earning points there counts as a
 * day of study too.
 */
export async function refreshGamification(current: GamificationSnapshot): Promise<GamificationUpdate> {
  if (!isProgressAllowed()) return unchangedUpdate(current);
  const { snapshot: settled, newBadges } = settle(current);
  if (!hasChanged(current, settled)) return unchangedUpdate(current);
  const newlyEarnedXp = xpGainedFrom(current, settled);
  const hasEarnedXp = newlyEarnedXp > 0;
  const snapshot = hasEarnedXp ? withStudyToday(settled) : settled;
  await persistMeta(snapshot);
  reportProgress(current, snapshot);
  return { snapshot, newlyEarnedXp, newBadges };
}

export async function recordFormatCompletion(
  current: GamificationSnapshot,
  sectionId: string,
  formatSlug: string
): Promise<GamificationUpdate> {
  const keyParts = { sectionId, formatSlug };
  const key = toCompletionKey(keyParts);
  const { completedKeys: earlierKeys } = current;
  if (!isProgressAllowed() || earlierKeys.includes(key)) return unchangedUpdate(current);
  const hydrated = true;
  const completedKeys = [...earlierKeys, key];
  const draft = { ...current, hydrated, completedKeys };
  const studiedDraft = withStudyToday(draft);
  const { snapshot, newBadges } = settle(studiedDraft);
  const newlyEarnedXp = xpGainedFrom(current, snapshot);
  const formatCompletion = { key, sectionId, formatSlug, snapshot, newlyEarnedXp };
  await persistFormatCompletion(formatCompletion);
  reportProgress(current, snapshot);
  return { snapshot, newlyEarnedXp, newBadges };
}

/** Finishing the day's Ulang Ingat practice pays once a day and counts as a day of study. */
export async function recordReviewDay(current: GamificationSnapshot): Promise<GamificationUpdate> {
  const today = getTodayIsometric();
  const { reviewDays: earlierDays } = current;
  if (!isProgressAllowed() || earlierDays.includes(today)) return unchangedUpdate(current);
  const hydrated = true;
  const reviewDays = [...earlierDays, today];
  const draft = { ...current, hydrated, reviewDays };
  const studiedDraft = withStudyToday(draft);
  const { snapshot, newBadges } = settle(studiedDraft);
  const newlyEarnedXp = xpGainedFrom(current, snapshot);
  await persistMeta(snapshot);
  reportProgress(current, snapshot);
  return { snapshot, newlyEarnedXp, newBadges };
}

export async function recordChallengeSolved(
  current: GamificationSnapshot,
  challengeId: string
): Promise<GamificationUpdate> {
  const { challengesSolved: earlierChallenges } = current;
  if (!isProgressAllowed() || earlierChallenges.includes(challengeId)) return unchangedUpdate(current);
  const hydrated = true;
  const challengesSolved = [...earlierChallenges, challengeId];
  const draft = { ...current, hydrated, challengesSolved };
  const studiedDraft = withStudyToday(draft);
  const { snapshot, newBadges } = settle(studiedDraft);
  const newlyEarnedXp = xpGainedFrom(current, snapshot);
  await persistMeta(snapshot);
  reportProgress(current, snapshot);
  return { snapshot, newlyEarnedXp, newBadges };
}
