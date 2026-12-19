"use client";

import React, { useRef } from "react";
import type { GameDefinition } from "@/data/games/types";
import { GameHud } from "./GameHud";
import { GameIntro } from "./GameIntro";
import { GameOverlay } from "./GameOverlay";
import { GameViewport } from "./GameViewport";
import { useGamePlay } from "./use-game-play";

interface IsoGameShellProps {
  readonly game: GameDefinition;
}

export function IsoGameShell({ game }: IsoGameShellProps) {
  const { progress, level, levelIndex, runId, overlay, hudItems, toast, ...gamePlay } = useGamePlay(game);
  const { handleEvent, startLevel, chooseLevel, showBriefing } = gamePlay;
  const boardRef = useRef<HTMLDivElement>(null);
  const levelCount = game.levels.length;
  const levelNumber = levelIndex + 1;
  const isPlaying = overlay === null;

  const selectLevel = (nextIndex: number) => {
    chooseLevel(nextIndex);
    boardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const selectNextLevel = () => selectLevel(levelIndex + 1);
  const returnToMenu = () => {
    showBriefing();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hudProps = { objective: level.objective, levelNumber, levelCount, items: hudItems, toast };
  const viewportProps = { game, levelIndex, runId, isActive: isPlaying, onEvent: handleEvent };
  const overlayActions = { onPlay: startLevel, onNext: selectNextLevel, onMenu: returnToMenu };
  const boardCover = isPlaying ? (
    <GameHud {...hudProps} onRestart={startLevel} onMenu={returnToMenu} />
  ) : (
    <GameOverlay state={overlay} level={level} levelNumber={levelNumber} {...overlayActions} />
  );

  return (
    <div className="space-y-6">
      <GameIntro game={game} progress={progress} currentIndex={levelIndex} onSelect={selectLevel} />
      <div ref={boardRef}>
        <GameViewport {...viewportProps}>{boardCover}</GameViewport>
      </div>
    </div>
  );
}
