/**
 * Builds what badge rules look at, including progress kept outside the database (game stars, found secrets),
 * and unlocks every badge the learner already qualifies for: badges never depend on the moment they were earned.
 */
import { map } from "lodash-es";
import { buildProgress } from "@/lib/curriculum/mastery";
import type { GamificationSnapshot } from "@/store/atoms";
import type { BadgeContext } from "./badge-rule-types";
import { BADGE_DEFINITIONS, type BadgeDefinition } from "./badges";
import { readGameStars, readGameStarsBySlug, readSecrets } from "./local-signals";

export * from "./local-signals";

export interface BadgeUnlock {
  readonly snapshot: GamificationSnapshot;
  readonly newBadges: readonly BadgeDefinition[];
}

export const buildBadgeContext = (snapshot: GamificationSnapshot): BadgeContext => {
  const { completedKeys } = snapshot;
  const progress = buildProgress(completedKeys);
  const gameStars = readGameStars();
  const games = readGameStarsBySlug();
  const secrets = readSecrets();
  return { snapshot, progress, gameStars, games, secrets };
};

/** Pure apart from reading local signals: badges the snapshot newly qualifies for, and the snapshot with them. */
export function withNewBadges(draft: GamificationSnapshot): BadgeUnlock {
  const badgeContext = buildBadgeContext(draft);
  const { unlockedBadges: earlierBadges } = draft;
  const isNewlyEarned = ({ id, check }: BadgeDefinition) => !earlierBadges.includes(id) && check(badgeContext);
  const newBadges = BADGE_DEFINITIONS.filter(isNewlyEarned);
  const newBadgeIds = map(newBadges, "id");
  const unlockedBadges = [...earlierBadges, ...newBadgeIds];
  const snapshot = { ...draft, unlockedBadges };
  return { snapshot, newBadges };
}
