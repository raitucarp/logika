/**
 * Builds what badge rules look at, including progress kept outside the database (game stars, found secrets),
 * and unlocks every badge the learner already qualifies for: badges never depend on the moment they were earned.
 */
import { map, sum, values } from "lodash-es";
import { GAME_PROGRESS_PREFIX } from "@/components/games/game-progress";
import { buildProgress } from "@/lib/curriculum/mastery";
import type { GamificationSnapshot } from "@/store/atoms";
import type { BadgeContext } from "./badge-rules";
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

/** Best stars across every game level of every topic. */
export const readGameStars = (): number => {
  const store = storage();
  if (!store) return 0;
  const keys = Array.from({ length: store.length }, (_, i) => store.key(i) ?? "");
  return sum(
    keys
      .filter((k) => k.startsWith(GAME_PROGRESS_PREFIX))
      .flatMap((k) => values((readJson(store.getItem(k)) ?? {}) as Record<string, unknown>))
      .filter((v): v is number => typeof v === "number")
  );
};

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

export const buildBadgeContext = (snap: GamificationSnapshot): BadgeContext => ({
  snap,
  progress: buildProgress(snap.completedKeys),
  gameStars: readGameStars(),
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
