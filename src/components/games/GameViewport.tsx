"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { GameDefinition } from "@/data/games/types";
import gamesCopy from "@/data/copy/games.json";
import { createIsoStage } from "./engine/iso-stage";
import type { GameEvent, GameSession, IsoStage, StagePointer } from "./engine/types";
import { loadGameModule } from "./registry";
import { viewport as s } from "./IsoGameShell.styles";

interface GameViewportProps {
  game: GameDefinition;
  levelIndex: number;
  /** Bump to restart the current level. */
  runId: number;
  /** Only an active viewport mounts a session (briefings/results pause play). */
  active: boolean;
  onEvent: (event: GameEvent) => void;
  children?: React.ReactNode;
}

const webGlSupport = { checked: false, value: true };
const supportsWebGl = () => {
  if (!webGlSupport.checked) {
    webGlSupport.checked = true;
    try {
      webGlSupport.value = Boolean(document.createElement("canvas").getContext("webgl2"));
    } catch {
      webGlSupport.value = false;
    }
  }
  return webGlSupport.value;
};
const subscribeNever = () => () => undefined;

export function GameViewport({ game, levelIndex, runId, active, onEvent, children }: GameViewportProps) {
  const sessionRef = useRef<GameSession | null>(null);
  const eventRef = useRef(onEvent);
  const [stage, setStage] = useState<IsoStage | null>(null);
  const webGl = useSyncExternalStore(subscribeNever, supportsWebGl, () => true);
  useEffect(() => { eventRef.current = onEvent; }, [onEvent]);

  /** The stage lives exactly as long as its host element (React 19 ref cleanup). */
  const hostRef = useCallback((host: HTMLDivElement | null) => {
    if (!host || !supportsWebGl()) return;
    const created = createIsoStage(host);
    setStage(created);
    return () => {
      sessionRef.current?.dispose();
      sessionRef.current = null;
      created.dispose();
      setStage(null);
    };
  }, []);

  useEffect(() => {
    if (!stage || !active) return;
    const cancelled = { value: false };
    loadGameModule(game.engine).then((mod) => {
      if (cancelled.value) return;
      stage.clearRoot();
      sessionRef.current = mod({
        stage,
        level: game.levels[levelIndex],
        labels: game.labels,
        emit: (event) => eventRef.current(event),
      });
      stage.canvas.parentElement?.focus({ preventScroll: true });
    });
    return () => {
      cancelled.value = true;
      sessionRef.current?.dispose();
      sessionRef.current = null;
    };
  }, [stage, active, game, levelIndex, runId]);

  const send = (kind: StagePointer["kind"], e: React.PointerEvent) =>
    sessionRef.current?.onPointer?.({ kind, clientX: e.clientX, clientY: e.clientY });
  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    send("down", e);
  };
  const onPointerMove = (e: React.PointerEvent) => send("move", e);
  const onPointerUp = (e: React.PointerEvent) => send("up", e);
  const onKeyDown = (e: React.KeyboardEvent) => {
    const heldConfirm = e.repeat && (e.key === " " || e.key === "Enter");
    if (heldConfirm || sessionRef.current?.onKey?.(e.key)) e.preventDefault();
  };

  return (
    <div className={s.frame()}>
      <div
        ref={hostRef}
        className={s.host()}
        tabIndex={0}
        role="application"
        aria-label={gamesCopy.canvasLabel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onKeyDown={onKeyDown}
      />
      {webGl && !stage && <div className={s.notice()}>{gamesCopy.loading}</div>}
      {!webGl && <div className={s.notice()}>{gamesCopy.noWebgl}</div>}
      {children}
    </div>
  );
}
