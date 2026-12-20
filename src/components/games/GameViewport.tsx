"use client";

import React, { useSyncExternalStore } from "react";
import { match } from "ts-pattern";
import { IN_TAB_ORDER } from "@/components/ui/attributes";
import type { GameDefinition } from "@/data/games/types";
import gamesCopy from "@/data/copy/games.json";
import type { GameEvent, StagePointer } from "./engine/types";
import { viewport as viewportStyles } from "./IsometricGameShell.styles";
import { useGameSession } from "./use-game-session";
import { supportsWebGl } from "./webgl-support";
import { constant } from "lodash-es";

const { canvasLabel, loading: loadingText, noWebgl: noWebGlText } = gamesCopy;
/** Keys that confirm a move: holding them down must not confirm again and again. */
const CONFIRM_KEYS: readonly string[] = [" ", "Enter"];

/** The canvas reads the keyboard itself, so screen readers hand every key to it. */
const CANVAS_HOST = { tabIndex: IN_TAB_ORDER, role: "application", "aria-label": canvasLabel } as const;

interface GameViewportProps {
  readonly game: GameDefinition;
  readonly levelIndex: number;
  /** Bump to restart the current level. */
  readonly runId: number;
  /** Only an active viewport mounts a session (briefings/results pause play). */
  readonly isActive: boolean;
  readonly onEvent: (event: GameEvent) => void;
  readonly children?: React.ReactNode;
}

const unsubscribeNothing = () => undefined;
const subscribeNever = () => unsubscribeNothing;
const assumeWebGl = () => true;

interface ViewportNoticeProps {
  readonly text: string;
}

const ViewportNotice = ({ text }: ViewportNoticeProps) => <div className={viewportStyles.notice()}>{text}</div>;

const whenNotWebGl = () => <ViewportNotice text={noWebGlText} />;
const whenNotStageReady = () => <ViewportNotice text={loadingText} />;

export function GameViewport({ game, levelIndex, runId, isActive, onEvent, children }: GameViewportProps) {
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
    const { key, repeat: isRepeated } = keyEvent;
    const isHeldConfirm = isRepeated && CONFIRM_KEYS.includes(key);
    const isHandled = isHeldConfirm || sessionRef.current?.onKey?.(key);
    if (isHandled) keyEvent.preventDefault();
  };

  const notice = match({ hasWebGl, isStageReady })
    .with({ hasWebGl: false }, whenNotWebGl)
    .with({ isStageReady: false }, whenNotStageReady)
    .otherwise(constant(null));

  return (
    <div className={viewportStyles.frame()}>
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
