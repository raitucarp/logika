"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameDefinition } from "@/data/games/types";
import { createIsometricStage } from "./engine/isometric-stage";
import type { GameEvent, GameSession, IsometricStage } from "./engine/types";
import { loadGameModule } from "./registry";
import { isSceneEngine } from "./scene-games";
import { supportsWebGl } from "./webgl-support";
import type { AnyModule } from "./registry";

interface GameSessionOptions {
  readonly game: GameDefinition;
  readonly levelIndex: number;
  readonly runId: number;
  readonly isActive: boolean;
  readonly onEvent: (event: GameEvent) => void;
}

/** Keeps one stage per host element and, while active, one game session per level and run. */
export function useGameSession({ game, levelIndex, runId, isActive, onEvent }: GameSessionOptions) {
  const sessionRef = useRef<GameSession | null>(null);
  const onEventRef = useRef(onEvent);
  const [stage, setStage] = useState<IsometricStage | null>(null);
  const [isPreparingLevel, setPreparingLevel] = useState(false);
  const setOnEventRefCurrent = () => {
    onEventRef.current = onEvent;
  };

  useEffect(setOnEventRefCurrent, [onEvent]);

  const endSession = useCallback(() => {
    sessionRef.current?.dispose();
    sessionRef.current = null;
  }, []);

  /** The stage lives exactly as long as its host element (React 19 ref cleanup). */
  const hostRef = useCallback(
    (host: HTMLDivElement | null) => {
      if (!host || !supportsWebGl()) return;
      const createdStage = createIsometricStage(host);
      setStage(createdStage);
      return () => {
        endSession();
        createdStage.dispose();
        setStage(null);
      };
    },
    [endSession]
  );
  const startGameSession = () => {
    const { engine, labels, levels } = game;
    if (!stage || !isActive || isSceneEngine(engine)) return;
    const loading = { isCancelled: false };
    const { [levelIndex]: level } = levels;
    const emit = (event: GameEvent) => onEventRef.current(event);
    const showLevel = () => {
      if (!loading.isCancelled) setPreparingLevel(false);
    };
    const startLoadedGame = (startGame: AnyModule) => {
      if (loading.isCancelled) return;
      stage.clearRoot();
      sessionRef.current = startGame({ stage, level, labels, emit });
      setPreparingLevel(true);
      void stage.prepareLevel().then(showLevel);
      stage.canvas.parentElement?.focus({ preventScroll: true });
    };

    loadGameModule(engine).then(startLoadedGame);
    return () => {
      loading.isCancelled = true;
      setPreparingLevel(false);
      endSession();
    };
  };

  useEffect(startGameSession, [stage, isActive, game, levelIndex, runId, endSession]);

  const isStageReady = stage !== null && !isPreparingLevel;
  return { hostRef, sessionRef, isStageReady };
}
