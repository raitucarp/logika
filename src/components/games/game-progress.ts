import { findIndex, isNumber, pickBy, sumBy } from "lodash-es";
import type { GameLevel } from "@/data/games/types";

/** Best stars per level id, persisted per game in localStorage. */
export type GameProgress = Record<string, number>;

const EMPTY: GameProgress = {};
/** Every game keeps its stars under this prefix plus the topic slug. */
export const GAME_PROGRESS_PREFIX = "logika:permainan:";
const storageKey = (sectionSlug: string) => `${GAME_PROGRESS_PREFIX}${sectionSlug}`;
const cache = new Map<string, GameProgress>();
const listeners = new Set<() => void>();

function readStorage(sectionSlug: string): GameProgress {
  try {
    const raw = JSON.parse(window.localStorage.getItem(storageKey(sectionSlug)) ?? "{}");
    return pickBy(raw, isNumber) as GameProgress;
  } catch {
    return EMPTY;
  }
}

/** `useSyncExternalStore` snapshot: stable object per game until it changes. */
export function getProgressSnapshot(sectionSlug: string): GameProgress {
  if (!cache.has(sectionSlug)) cache.set(sectionSlug, readStorage(sectionSlug));
  return cache.get(sectionSlug) ?? EMPTY;
}

export const getServerProgress = () => EMPTY;

export function subscribeProgress(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (!e.key?.startsWith(storageKey(""))) return;
    cache.clear();
    onChange();
  };
  listeners.add(onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function commitProgress(sectionSlug: string, progress: GameProgress) {
  cache.set(sectionSlug, progress);
  window.localStorage.setItem(storageKey(sectionSlug), JSON.stringify(progress));
  listeners.forEach((notify) => notify());
}

/** Pure: keep the best result per level. */
export const withResult = (progress: GameProgress, levelId: string, stars: number): GameProgress => ({
  ...progress,
  [levelId]: Math.max(progress[levelId] ?? 0, stars),
});

/** Index of the first level not yet cleared (or the last level when all are cleared). */
export function firstOpenLevel<S>(levels: GameLevel<S>[], progress: GameProgress) {
  const idx = findIndex(levels, (lvl) => !progress[lvl.id]);
  return idx === -1 ? levels.length - 1 : idx;
}

/** A level is playable when it is the first one or the previous one is cleared. */
export const isUnlocked = <S>(levels: GameLevel<S>[], progress: GameProgress, idx: number) =>
  idx === 0 || Boolean(progress[levels[idx - 1]?.id]);

/** Stars earned on the levels the game has now (stale ids from older versions are ignored). */
export const totalStars = <S>(levels: GameLevel<S>[], progress: GameProgress) =>
  sumBy(levels, (lvl) => progress[lvl.id] ?? 0);
