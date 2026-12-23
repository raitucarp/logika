"use client";

import React, { Suspense, useEffect, useRef } from "react";
import gamesCopy from "@/data/copy/games.json";
import { viewport as viewportStyles } from "./IsometricGameShell.styles";
import type { GameControls } from "./scene-game";
import { SceneGame } from "./SceneGame";
import type { SceneEngine } from "./scene-games";
import { CANVAS_HOST, ViewportNotice, isKeyUsed, type GameViewportProps } from "./viewport-parts";
import { useStageTone } from "./stage-tone";

interface SceneGameViewportProps extends GameViewportProps {
  readonly engine: SceneEngine;
}

const { loading: loadingText } = gamesCopy;
const FOCUS_QUIETLY = { preventScroll: true } as const;
const LOADING_NOTICE = <ViewportNotice text={loadingText} />;

/**
 * The board of a scene game. The notice shows until the scene has drawn its first picture over it; the pointer goes
 * straight to the scene's own objects, and keys go to the game through its controls.
 */
/** A Realisme Daluang scene turns to night with the site, and its HUD with it. */
const HAS_NIGHT_WORLD = true;

export function SceneGameViewport({
  engine,
  game,
  levelIndex,
  runId,
  isActive,
  onEvent,
  children,
}: SceneGameViewportProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<GameControls | null>(null);
  const handleKeyDown = (keyEvent: React.KeyboardEvent) => {
    const readKey = (key: string) => controlsRef.current?.onKey(key) ?? false;
    if (isKeyUsed(keyEvent, readKey)) keyEvent.preventDefault();
  };
  const focusBoard = () => {
    if (isActive) hostRef.current?.focus(FOCUS_QUIETLY);
  };
  useEffect(focusBoard, [isActive, runId]);
  const sceneProps = { engine, game, levelIndex, runId, isActive, onEvent };
  const stageTone = useStageTone(HAS_NIGHT_WORLD);
  return (
    <div className={viewportStyles.frame()} {...stageTone}>
      {LOADING_NOTICE}
      <div ref={hostRef} className={viewportStyles.sceneHost()} {...CANVAS_HOST} onKeyDown={handleKeyDown}>
        <Suspense>
          <SceneGame {...sceneProps} controlsRef={controlsRef} />
        </Suspense>
      </div>
      {children}
    </div>
  );
}
