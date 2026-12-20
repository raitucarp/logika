/** Progress kept in localStorage rather than the database: best game stars per level, and found secrets. */
import {
  flatMap,
  fromPairs,
  isArray,
  isNumber,
  isString,
  mergeWith,
  pickBy,
  sum,
  times,
  toPairs,
  uniq,
  values,
} from "lodash-es";
import { GAME_PROGRESS_PREFIX } from "@/components/games/game-progress";
import { isProgressAllowed } from "@/lib/analytics/consent-store";
import { trackEvent } from "@/lib/analytics/track";
import type { GameStarsBySlug } from "./points-earned";

type JsonRecord = Readonly<Record<string, unknown>>;
type LevelStars = Readonly<Record<string, number>>;

const SECRETS_KEY = "logika:rahasia";
const SECRET_CATEGORY = "gamifikasi_rahasia";
const EMPTY_JSON = "null";
const EMPTY_RECORD: JsonRecord = {};
const NO_SECRETS: readonly string[] = [];

const browserStorage = (): Storage | null => (typeof window === "undefined" ? null : window.localStorage);

const parseStoredJson = (storedJson: string | null): unknown => {
  try {
    return JSON.parse(storedJson ?? EMPTY_JSON);
  } catch {
    return null;
  }
};

const writeStoredJson = (storage: Storage, storageKey: string, jsonContent: unknown) => {
  const storedJson = JSON.stringify(jsonContent);
  storage.setItem(storageKey, storedJson);
};

const isJsonRecord = (candidate: unknown): candidate is JsonRecord =>
  typeof candidate === "object" && candidate !== null;

const levelStarsOf = (storedJson: string | null): LevelStars => {
  const parsedLevels = parseStoredJson(storedJson);
  const levelRecord = isJsonRecord(parsedLevels) ? parsedLevels : EMPTY_RECORD;
  return pickBy(levelRecord, isNumber);
};

const storageKeysOf = (storage: Storage): string[] => {
  const { length } = storage;
  const readStorageKey = (index: number) => storage.key(index) ?? "";
  return times(length, readStorageKey);
};

const isGameProgressKey = (storageKey: string) => storageKey.startsWith(GAME_PROGRESS_PREFIX);
const gameProgressKeyOf = (slug: string) => `${GAME_PROGRESS_PREFIX}${slug}`;

/** Best stars per level of every game the learner has played, keyed by topic slug. */
export const readGameStarsBySlug = (): GameStarsBySlug => {
  const storage = browserStorage();
  if (!storage) return {};
  const gameKeys = storageKeysOf(storage).filter(isGameProgressKey);
  const createStarPair = (gameKey: string): [string, LevelStars] => {
    const slug = gameKey.slice(GAME_PROGRESS_PREFIX.length);
    const storedLevels = storage.getItem(gameKey);
    const levelStars = levelStarsOf(storedLevels);
    return [slug, levelStars];
  };
  const starPairs = gameKeys.map(createStarPair);
  return fromPairs(starPairs);
};

/** Best stars across every game level of every topic. */
export const readGameStars = (): number => {
  const gameStarsBySlug = readGameStarsBySlug();
  const levelStarsPerGame = values(gameStarsBySlug);
  const allLevelStars = flatMap(levelStarsPerGame, values);
  return sum(allLevelStars);
};

export const readSecrets = (): string[] => {
  const storage = browserStorage();
  const storedSecrets = storage?.getItem(SECRETS_KEY) ?? null;
  const parsedSecrets = parseStoredJson(storedSecrets);
  return isArray(parsedSecrets) ? parsedSecrets.filter(isString) : [];
};

/** Remembers a found secret; the badge follows the next time progress is evaluated. */
export const markSecret = (flag: string) => {
  const storage = browserStorage();
  const secrets = readSecrets();
  if (!storage || !isProgressAllowed() || secrets.includes(flag)) return;
  const withFlag = [...secrets, flag];
  writeStoredJson(storage, SECRETS_KEY, withFlag);
  trackEvent("secret_found", { event_category: SECRET_CATEGORY, secret_id: flag });
};

const keepBestStars = (currentStars?: number, restoredStars?: number) =>
  Math.max(currentStars ?? 0, restoredStars ?? 0);

/** Restores game stars and found secrets from a backup, keeping whichever result is better per level. */
export const restoreLocalSignals = (games: GameStarsBySlug = {}, secrets: readonly string[] = NO_SECRETS) => {
  const storage = browserStorage();
  if (!storage) return;
  const currentStarsBySlug = readGameStarsBySlug();
  const restoredGames = toPairs(games);
  const restoreGameStars = ([slug, restoredLevels]: [string, Readonly<Record<string, number>>]) => {
    const currentLevels = { ...currentStarsBySlug[slug] };
    const restoredLevelStars = pickBy(restoredLevels, isNumber);
    const bestLevels = mergeWith(currentLevels, restoredLevelStars, keepBestStars);
    const gameKey = gameProgressKeyOf(slug);
    writeStoredJson(storage, gameKey, bestLevels);
  };
  restoredGames.forEach(restoreGameStars);
  const restoredSecrets = secrets.filter(isString);
  const allSecrets = uniq([...readSecrets(), ...restoredSecrets]);
  writeStoredJson(storage, SECRETS_KEY, allSecrets);
};
