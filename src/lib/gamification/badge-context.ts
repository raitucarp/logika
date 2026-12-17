/**
 * Builds what badge rules look at, including progress kept outside the database (game stars, found secrets),
 * and unlocks every badge the learner already qualifies for: badges never depend on the moment they were earned.
 */
import { flatMap, fromPairs, isNumber, isString, map, mergeWith, pickBy, sum, uniq, values } from "lodash-es";
import { GAME_PROGRESS_PREFIX } from "@/components/games/game-progress";
import { buildProgress } from "@/lib/curriculum/mastery";
import type { GamificationSnapshot } from "@/store/atoms";
import type { BadgeContext } from "./badge-rules";
import type { GameStarsBySlug } from "./points-earned";
import { BADGE_DEFINITIONS, type BadgeDefinition } from "./badges";

const SECRETS_KEY = "logika:rahasia";

const storage = () => (typeof window === "undefined" ? null : window.localStorage);

const readJson = (raw: string | null): unknown => {
  try {
    return JSON.parse(raw ?? "null");
  } catch {
    return null;
  }
};

/** Best stars per level of every game the learner has played, keyed by topic slug. */
export const readGameStarsBySlug = (): GameStarsBySlug => {
  const store = storage();
  if (!store) return {};
  const keys = Array.from({ length: store.length }, (_, i) => store.key(i) ?? "");
  return fromPairs(
    keys
      .filter((k) => k.startsWith(GAME_PROGRESS_PREFIX))
      .map((k) => [
        k.slice(GAME_PROGRESS_PREFIX.length),
        pickBy((readJson(store.getItem(k)) ?? {}) as Record<string, unknown>, isNumber) as Record<string, number>,
      ])
  );
};

/** Best stars across every game level of every topic. */
export const readGameStars = (): number => sum(flatMap(values(readGameStarsBySlug()), values));

export const readSecrets = (): string[] => {
  const raw = readJson(storage()?.getItem(SECRETS_KEY) ?? null);
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
};

/** Remembers a found secret; the badge follows the next time progress is evaluated. */
export const markSecret = (flag: string) => {
  const store = storage();
  const secrets = readSecrets();
  if (!store || secrets.includes(flag)) return;
  store.setItem(SECRETS_KEY, JSON.stringify([...secrets, flag]));
};

/** Restores game stars and found secrets from a backup, keeping whichever result is better per level. */
export const restoreLocalSignals = (games: GameStarsBySlug = {}, secrets: string[] = []) => {
  const store = storage();
  if (!store) return;
  const current = readGameStarsBySlug();
  Object.entries(games).forEach(([slug, levels]) => {
    const merged = mergeWith({ ...current[slug] }, pickBy(levels, isNumber), (a?: number, b?: number) => Math.max(a ?? 0, b ?? 0));
    store.setItem(`${GAME_PROGRESS_PREFIX}${slug}`, JSON.stringify(merged));
  });
  store.setItem(SECRETS_KEY, JSON.stringify(uniq([...readSecrets(), ...secrets.filter(isString)])));
};

export const buildBadgeContext = (snap: GamificationSnapshot): BadgeContext => ({
  snap,
  progress: buildProgress(snap.completedKeys),
  gameStars: readGameStars(),
  games: readGameStarsBySlug(),
  secrets: readSecrets(),
});

/** Pure apart from reading local signals: badges the snapshot newly qualifies for, and the snapshot with them. */
export function withNewBadges(draft: GamificationSnapshot) {
  const ctx = buildBadgeContext(draft);
  const newBadges: BadgeDefinition[] = BADGE_DEFINITIONS.filter(
    (b) => !draft.unlockedBadges.includes(b.id) && b.check(ctx)
  );
  const snapshot = { ...draft, unlockedBadges: [...draft.unlockedBadges, ...map(newBadges, "id")] };
  return { snapshot, newBadges };
}
