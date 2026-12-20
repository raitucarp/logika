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

interface WhenHudInput {
  items: readonly HudItem[];
}

interface WhenToastInput {
  text: string;
  tone: ToastTone;
}

interface WhenWinInput {
  stars: 1 | 2 | 3;
  note?: string;
}

interface WhenLoseInput {
  reason: string;
}

const { commitProgress, firstOpenLevelIndex, getProgressSnapshot, getServerProgress, subscribeProgress, withResult } =
  gameProgress;

const BRIEFING: OverlayState = { kind: "briefing" };
const NO_HUD_ITEMS: readonly HudItem[] = [];
const SHORTEST_TOAST_MILLISECONDS = 2200;
const LONGEST_TOAST_MILLISECONDS = 7000;

/** Long explanations stay up longer: about 55 ms a character, between 2.2 s and 7 s. */
const toastMilliseconds = ({ length }: string) =>
  clamp(900 + length * 55, SHORTEST_TOAST_MILLISECONDS, LONGEST_TOAST_MILLISECONDS);

/** One message at a time, taken away again after the time needed to read it. */
function useToast() {
  const [toast, setToast] = useState<GameToast | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);
  const scheduleToastCleanup = () => () => window.clearTimeout(toastTimerRef.current);
  useEffect(scheduleToastCleanup, []);

  const hideToast = useCallback(() => setToast(null), []);
  const showToast = useCallback(
    (text: string, tone: ToastTone) => {
      window.clearTimeout(toastTimerRef.current);
      setToast({ text, tone, id: Date.now() });
      toastTimerRef.current = window.setTimeout(hideToast, toastMilliseconds(text));
    },
    [hideToast]
  );
  return { toast, showToast, hideToast };
}

const increaseRunId = (previousRunId: number) => previousRunId + 1;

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
      const whenHud = ({ items }: WhenHudInput) => setHudItems(items);
      const whenToast = ({ text, tone }: WhenToastInput) => showToast(text, tone);
      const whenWin = ({ stars, note }: WhenWinInput) => {
        const latestProgress = getProgressSnapshot(sectionSlug);
        const improvedProgress = withResult(latestProgress, levelId, stars);
        commitProgress(sectionSlug, improvedProgress);
        setOverlay({ kind: "won", stars, note, isLast });
      };
      const whenLose = ({ reason }: WhenLoseInput) => setOverlay({ kind: "lost", reason });
      return match(gameEvent)
        .with({ type: "hud" }, whenHud)
        .with({ type: "toast" }, whenToast)
        .with({ type: "win" }, whenWin)
        .with({ type: "lose" }, whenLose)
        .exhaustive();
    },
    [sectionSlug, levelId, isLast, showToast, reportGameEvent]
  );

  const startLevel = () => {
    reportStart();
    setChosenIndex(levelIndex);
    setHudItems(NO_HUD_ITEMS);
    hideToast();
    setRunId(increaseRunId);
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
