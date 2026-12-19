"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameDefinition } from "@/data/games/types";
import { createIsoStage } from "./engine/iso-stage";
import type { GameEvent, GameSession, IsoStage } from "./engine/types";
import { loadGameModule } from "./registry";
import { supportsWebGl } from "./web-gl-support";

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
  const [stage, setStage] = useState<IsoStage | null>(null);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  const endSession = useCallback(() => {
    sessionRef.current?.dispose();
    sessionRef.current = null;
  }, []);

  /** The stage lives exactly as long as its host element (React 19 ref cleanup). */
  const hostRef = useCallback(
    (host: HTMLDivElement | null) => {
      if (!host || !supportsWebGl()) return;
      const createdStage = createIsoStage(host);
      setStage(createdStage);
      return () => {
        endSession();
        createdStage.dispose();
        setStage(null);
      };
    },
    [endSession]
  );

  useEffect(() => {
    if (!stage || !isActive) return;
    const loading = { isCancelled: false };
    const { engine, labels, levels } = game;
    const { [levelIndex]: level } = levels;
    const emit = (event: GameEvent) => onEventRef.current(event);

    loadGameModule(engine).then((startGame) => {
      if (loading.isCancelled) return;
      stage.clearRoot();
      sessionRef.current = startGame({ stage, level, labels, emit });
      stage.canvas.parentElement?.focus({ preventScroll: true });
    });
    return () => {
      loading.isCancelled = true;
      endSession();
    };
  }, [stage, isActive, game, levelIndex, runId, endSession]);

  const isStageReady = stage !== null;
  return { hostRef, sessionRef, isStageReady };
}
