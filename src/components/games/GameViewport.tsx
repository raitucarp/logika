"use client";

import React, { useSyncExternalStore } from "react";
import { constant } from "lodash-es";
import { match } from "ts-pattern";
import gamesCopy from "@/data/copy/games.json";
import type { StagePointer } from "./engine/types";
import { viewport as viewportStyles } from "./IsometricGameShell.styles";
import { SceneGameViewport } from "./SceneGameViewport";
import { isSceneEngine } from "./scene-games";
import { useGameSession } from "./use-game-session";
import { CANVAS_HOST, ViewportNotice, isKeyUsed, type GameViewportProps } from "./viewport-parts";
import { supportsWebGl } from "./webgl-support";
import { useStageTone } from "./stage-tone";

const { loading: loadingText, noWebgl: noWebGlText } = gamesCopy;

const unsubscribeNothing = () => undefined;
const subscribeNever = () => unsubscribeNothing;
const assumeWebGl = () => true;

const whenNotWebGl = () => <ViewportNotice text={noWebGlText} />;
const whenNotStageReady = () => <ViewportNotice text={loadingText} />;

/** The old engine draws no night: its boards stay in daylight, and so does their HUD. */
const HAS_NO_NIGHT_WORLD = false;

/** A board of the old imperative engine: one stage per board, one session per level and run. */
function StageGameViewport({ game, levelIndex, runId, isActive, onEvent, children }: GameViewportProps) {
  const { hostRef, sessionRef, isStageReady } = useGameSession({ game, levelIndex, runId, isActive, onEvent });
  const hasWebGl = useSyncExternalStore(subscribeNever, supportsWebGl, assumeWebGl);

  const sendPointer = (kind: StagePointer["kind"], { clientX, clientY }: React.PointerEvent) =>
    sessionRef.current?.onPointer?.({ kind, clientX, clientY });
  const handlePointerDown = (pointerEvent: React.PointerEvent) => {
    const { currentTarget, pointerId } = pointerEvent;
    currentTarget.setPointerCapture(pointerId);
    sendPointer("down", pointerEvent);
  };
  const handlePointerMove = (pointerEvent: React.PointerEvent) => sendPointer("move", pointerEvent);
  const handlePointerUp = (pointerEvent: React.PointerEvent) => sendPointer("up", pointerEvent);
  const handleKeyDown = (keyEvent: React.KeyboardEvent) => {
    const readKey = (key: string) => sessionRef.current?.onKey?.(key);
    if (isKeyUsed(keyEvent, readKey)) keyEvent.preventDefault();
  };

  const stageTone = useStageTone(HAS_NO_NIGHT_WORLD);
  const notice = match({ hasWebGl, isStageReady })
    .with({ hasWebGl: false }, whenNotWebGl)
    .with({ isStageReady: false }, whenNotStageReady)
    .otherwise(constant(null));

  return (
    <div className={viewportStyles.frame()} {...stageTone}>
      <div
        ref={hostRef}
        className={viewportStyles.host()}
        {...CANVAS_HOST}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={handleKeyDown}
      />
      {notice}
      {children}
    </div>
  );
}

/** The game board: a scene game on the Realisme Daluang stage, or a board of the old engine. */
export function GameViewport(props: GameViewportProps) {
  const { engine } = props.game;
  if (isSceneEngine(engine)) return <SceneGameViewport {...props} engine={engine} />;
  return <StageGameViewport {...props} />;
}
