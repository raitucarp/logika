"use client";

import React, { useRef } from "react";
import type { GameDefinition } from "@/data/games/types";
import { GameHud } from "./GameHud";
import { GameIntro } from "./GameIntro";
import { GameOverlay } from "./GameOverlay";
import { GameViewport } from "./GameViewport";
import { useGamePlay } from "./use-game-play";
import { scrollToBoard } from "./scroll-to-board";

const ROOT_CLASS_NAME = "space-y-6";
/** Room for the sticky site header, so the board's own top bar (level, crates, lives, time) stays in view. */
const BOARD_CLASS_NAME = "scroll-mt-20";
const SCROLL_TO_TOP = { top: 0, behavior: "smooth" } as const;

interface IsometricGameShellProps {
  readonly game: GameDefinition;
}

export function IsometricGameShell({ game }: IsometricGameShellProps) {
  const { progress, level, levelIndex, runId, overlay, hudItems, toast, ...gamePlay } = useGamePlay(game);
  const { handleEvent, startLevel, chooseLevel, showBriefing } = gamePlay;
  const boardRef = useRef<HTMLDivElement>(null);
  const levelCount = game.levels.length;
  const levelNumber = levelIndex + 1;
  const isPlaying = overlay === null;

  const selectLevel = (nextIndex: number) => {
    chooseLevel(nextIndex);
    scrollToBoard(boardRef.current);
  };
  const selectNextLevel = () => selectLevel(levelIndex + 1);
  const returnToMenu = () => {
    showBriefing();
    window.scrollTo(SCROLL_TO_TOP);
  };

  const hudProps = { objective: level.objective, levelNumber, levelCount, items: hudItems, toast };
  const viewportProps = { game, levelIndex, runId, isActive: isPlaying, onEvent: handleEvent };
  const playLevel = () => {
    startLevel();
    scrollToBoard(boardRef.current);
  };
  const overlayActions = { onPlay: playLevel, onNext: selectNextLevel, onMenu: returnToMenu };
  const boardCover = isPlaying ? (
    <GameHud {...hudProps} onRestart={startLevel} onMenu={returnToMenu} />
  ) : (
    <GameOverlay state={overlay} level={level} levelNumber={levelNumber} {...overlayActions} />
  );

  return (
    <div className={ROOT_CLASS_NAME}>
      <GameIntro game={game} progress={progress} currentIndex={levelIndex} onSelect={selectLevel} />
      <div ref={boardRef} className={BOARD_CLASS_NAME}>
        <GameViewport {...viewportProps}>{boardCover}</GameViewport>
      </div>
    </div>
  );
}
