import { findIndex, isNumber, pickBy, sumBy } from "lodash-es";
import type { GameLevel } from "@/data/games/types";
import { isProgressAllowed, subscribeConsent } from "@/lib/analytics/consent-store";

type Notify = () => void;

/** Best stars per level id, persisted per game in localStorage. */
export type GameProgress = Readonly<Record<string, number>>;

type LevelKey = Pick<GameLevel<unknown>, "id">;

const EMPTY_PROGRESS: GameProgress = {};
/** Every game keeps its stars under this prefix plus the topic slug. */
export const GAME_PROGRESS_PREFIX = "logika:permainan:";
const storageKeyOf = (sectionSlug: string) => `${GAME_PROGRESS_PREFIX}${sectionSlug}`;
const progressBySlug = new Map<string, GameProgress>();
const listeners = new Set<() => void>();

function readStoredProgress(sectionSlug: string): GameProgress {
  if (!isProgressAllowed()) return EMPTY_PROGRESS;
  try {
    const storageKey = storageKeyOf(sectionSlug);
    const storedJson = window.localStorage.getItem(storageKey) ?? "{}";
    const storedLevels: Readonly<Record<string, unknown>> = JSON.parse(storedJson);
    return pickBy(storedLevels, isNumber);
  } catch {
    return EMPTY_PROGRESS;
  }
}

/** `useSyncExternalStore` snapshot: stable object per game until it changes. */
export function getProgressSnapshot(sectionSlug: string): GameProgress {
  const knownProgress = progressBySlug.get(sectionSlug);
  if (knownProgress) return knownProgress;
  const storedProgress = readStoredProgress(sectionSlug);
  progressBySlug.set(sectionSlug, storedProgress);
  return storedProgress;
}

export const getServerProgress = () => EMPTY_PROGRESS;

export function subscribeProgress(onChange: Notify) {
  const readAgain = () => {
    progressBySlug.clear();
    onChange();
  };
  const handleStorageChange = ({ key }: StorageEvent) => {
    if (key?.startsWith(GAME_PROGRESS_PREFIX)) readAgain();
  };
  listeners.add(onChange);
  window.addEventListener("storage", handleStorageChange);
  const unsubscribeConsent = subscribeConsent(readAgain);
  return () => {
    unsubscribeConsent();
    listeners.delete(onChange);
    window.removeEventListener("storage", handleStorageChange);
  };
}

const storeProgress = (sectionSlug: string, progress: GameProgress) => {
  const storageKey = storageKeyOf(sectionSlug);
  const storedJson = JSON.stringify(progress);
  window.localStorage.setItem(storageKey, storedJson);
};

const notifyListener = (notify: Notify) => notify();

/** Without permission to keep progress, a result still opens the next level but is gone with the page. */
export function commitProgress(sectionSlug: string, progress: GameProgress) {
  progressBySlug.set(sectionSlug, progress);
  if (isProgressAllowed()) storeProgress(sectionSlug, progress);
  listeners.forEach(notifyListener);
}

/** Pure: keep the best result per level. */
export const withResult = (progress: GameProgress, levelId: string, stars: number): GameProgress => {
  const bestStars = Math.max(progress[levelId] ?? 0, stars);
  return { ...progress, [levelId]: bestStars };
};

/** Index of the first level not yet cleared (or the last level when all are cleared). */
export function firstOpenLevelIndex(levels: readonly LevelKey[], progress: GameProgress) {
  const isUnclearedLevel = ({ id }: LevelKey) => !progress[id];
  const openIndex = findIndex(levels, isUnclearedLevel);
  return openIndex === -1 ? levels.length - 1 : openIndex;
}

/** A level is playable when it is the first one or the previous one is cleared. */
export const isUnlocked = (levels: readonly LevelKey[], progress: GameProgress, levelIndex: number) => {
  if (levelIndex === 0) return true;
  const { [levelIndex - 1]: previousLevel } = levels;
  return Boolean(progress[previousLevel?.id]);
};

/** Stars earned on the levels the game has now (stale ids from older versions are ignored). */
export const totalStars = (levels: readonly LevelKey[], progress: GameProgress) => {
  const readLevelStars = ({ id }: LevelKey) => progress[id] ?? 0;
  return sumBy(levels, readLevelStars);
};
