"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { match } from "ts-pattern";
import type { GameDefinition } from "@/data/games/types";
import { GameViewport } from "./GameViewport";
import { GameHud } from "./GameHud";
import { GameOverlay, type OverlayState } from "./GameOverlay";
import { GameIntro } from "./GameIntro";
import type { GameEvent, HudItem, ToastTone } from "./engine/types";
import {
  commitProgress,
  firstOpenLevel,
  getProgressSnapshot,
  getServerProgress,
  subscribeProgress,
  withResult,
} from "./game-progress";

/** Long explanations stay up longer: about 55 ms a character, between 2.2 s and 7 s. */
const toastMs = (text: string) => Math.min(7000, Math.max(2200, 900 + text.length * 55));

export function IsoGameShell({ game }: { game: GameDefinition }) {
  const progress = useSyncExternalStore(
    subscribeProgress,
    () => getProgressSnapshot(game.sectionSlug),
    getServerProgress
  );
  const [chosenIndex, setChosenIndex] = useState<number | null>(null);
  const [runId, setRunId] = useState(0);
  const [overlay, setOverlay] = useState<OverlayState | null>({ kind: "briefing" });
  const [hudItems, setHudItems] = useState<HudItem[]>([]);
  const [toast, setToast] = useState<{ text: string; tone: ToastTone; id: number } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const viewportRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const levelIndex = chosenIndex ?? firstOpenLevel(game.levels, progress);
  const level = game.levels[levelIndex];
  const isLast = levelIndex === game.levels.length - 1;

  const onEvent = useCallback(
    (event: GameEvent) =>
      match(event)
        .with({ type: "hud" }, (e) => setHudItems(e.items))
        .with({ type: "toast" }, (e) => {
          window.clearTimeout(toastTimer.current);
          setToast({ text: e.text, tone: e.tone, id: Date.now() });
          toastTimer.current = window.setTimeout(() => setToast(null), toastMs(e.text));
        })
        .with({ type: "win" }, (e) => {
          commitProgress(game.sectionSlug, withResult(getProgressSnapshot(game.sectionSlug), level.id, e.stars));
          setOverlay({ kind: "won", stars: e.stars, note: e.note, isLast });
        })
        .with({ type: "lose" }, (e) => setOverlay({ kind: "lost", reason: e.reason }))
        .exhaustive(),
    [game.sectionSlug, level.id, isLast]
  );

  const play = () => {
    setChosenIndex(levelIndex);
    setHudItems([]);
    setToast(null);
    setRunId((n) => n + 1);
    setOverlay(null);
  };
  const selectLevel = (idx: number) => {
    setChosenIndex(idx);
    setOverlay({ kind: "briefing" });
    viewportRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const toMenu = () => {
    setOverlay({ kind: "briefing" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <GameIntro game={game} progress={progress} currentIndex={levelIndex} onSelect={selectLevel} />
      <div ref={viewportRef}>
        <GameViewport game={game} levelIndex={levelIndex} runId={runId} active={overlay === null} onEvent={onEvent}>
          {overlay === null ? (
            <GameHud
              objective={level.objective}
              levelNumber={levelIndex + 1}
              levelCount={game.levels.length}
              items={hudItems}
              toast={toast}
              onRestart={play}
              onMenu={toMenu}
            />
          ) : (
            <GameOverlay
              state={overlay}
              level={level}
              levelNumber={levelIndex + 1}
              onPlay={play}
              onNext={() => selectLevel(levelIndex + 1)}
              onMenu={toMenu}
            />
          )}
        </GameViewport>
      </div>
    </div>
  );
}
