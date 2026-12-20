"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { clamp } from "lodash-es";
import { match } from "ts-pattern";
import type { GameDefinition } from "@/data/games/types";
import type { GameEvent, HudItem, ToastTone } from "./engine/types";
import type { GameToast } from "./GameHud";
import type { OverlayState } from "./GameOverlay";
import { useGameReport } from "./use-game-report";
import * as gameProgress from "./game-progress";

const { commitProgress, firstOpenLevelIndex, getProgressSnapshot, getServerProgress, subscribeProgress, withResult } = gameProgress;

const BRIEFING: OverlayState = { kind: "briefing" };
const NO_HUD_ITEMS: readonly HudItem[] = [];
const SHORTEST_TOAST_MS = 2200;
const LONGEST_TOAST_MS = 7000;

/** Long explanations stay up longer: about 55 ms a character, between 2.2 s and 7 s. */
const toastMs = ({ length }: string) => clamp(900 + length * 55, SHORTEST_TOAST_MS, LONGEST_TOAST_MS);

/** One message at a time, taken away again after the time needed to read it. */
function useToast() {
  const [toast, setToast] = useState<GameToast | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  const hideToast = useCallback(() => setToast(null), []);
  const showToast = useCallback(
    (text: string, tone: ToastTone) => {
      window.clearTimeout(toastTimerRef.current);
      setToast({ text, tone, id: Date.now() });
      toastTimerRef.current = window.setTimeout(hideToast, toastMs(text));
    },
    [hideToast]
  );
  return { toast, showToast, hideToast };
}

/** Everything a game page keeps track of: the level, its run, the stars, and what is shown over the board. */
export function useGamePlay({ sectionSlug, levels }: GameDefinition) {
  const readProgress = () => getProgressSnapshot(sectionSlug);
  const progress = useSyncExternalStore(subscribeProgress, readProgress, getServerProgress);
  const [chosenIndex, setChosenIndex] = useState<number | null>(null);
  const [runId, setRunId] = useState(0);
  const [overlay, setOverlay] = useState<OverlayState | null>(BRIEFING);
  const [hudItems, setHudItems] = useState(NO_HUD_ITEMS);
  const { toast, showToast, hideToast } = useToast();

  const levelIndex = chosenIndex ?? firstOpenLevelIndex(levels, progress);
  const { [levelIndex]: level } = levels;
  const { id: levelId } = level;
  const isLast = levelIndex === levels.length - 1;
  const { reportStart, reportGameEvent, reportLevelChosen } = useGameReport(level, levelIndex);

  const handleEvent = useCallback(
    (gameEvent: GameEvent) => {
      reportGameEvent(gameEvent);
      return match(gameEvent)
        .with({ type: "hud" }, ({ items }) => setHudItems(items))
        .with({ type: "toast" }, ({ text, tone }) => showToast(text, tone))
        .with({ type: "win" }, ({ stars, note }) => {
          const latestProgress = getProgressSnapshot(sectionSlug);
          const improvedProgress = withResult(latestProgress, levelId, stars);
          commitProgress(sectionSlug, improvedProgress);
          setOverlay({ kind: "won", stars, note, isLast });
        })
        .with({ type: "lose" }, ({ reason }) => setOverlay({ kind: "lost", reason }))
        .exhaustive();
    },
    [sectionSlug, levelId, isLast, showToast, reportGameEvent]
  );

  const startLevel = () => {
    reportStart();
    setChosenIndex(levelIndex);
    setHudItems(NO_HUD_ITEMS);
    hideToast();
    setRunId((previousRunId) => previousRunId + 1);
    setOverlay(null);
  };
  const showBriefing = () => setOverlay(BRIEFING);
  const chooseLevel = (nextIndex: number) => {
    reportLevelChosen(nextIndex);
    setChosenIndex(nextIndex);
    showBriefing();
  };

  const playState = { progress, level, levelIndex, runId, overlay, hudItems, toast };
  return { ...playState, handleEvent, startLevel, chooseLevel, showBriefing };
}
