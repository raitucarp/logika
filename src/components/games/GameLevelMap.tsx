"use client";

import React from "react";
import { match } from "ts-pattern";
import { BUTTON_TYPE, GAMIFIED } from "@/components/ui/attributes";
import gamesCopy from "@/data/copy/games.json";
import type { GameDefinition, GameLevel } from "@/data/games/types";
import { isUnlocked, type GameProgress } from "./game-progress";
import { shell as shellStyles } from "./IsometricGameShell.styles";
import { constant } from "lodash-es";

const { lockedHint } = gamesCopy;

type LevelState = "current" | "cleared" | "open" | "locked";

interface LevelStateFacts {
  readonly isCurrent: boolean;
  readonly isCleared: boolean;
  readonly isOpen: boolean;
}

const levelStateOf = (facts: LevelStateFacts) =>
  match(facts)
    .returnType<LevelState>()
    .with({ isCurrent: true }, constant("current"))
    .with({ isCleared: true }, constant("cleared"))
    .with({ isOpen: true }, constant("open"))
    .otherwise(constant("locked"));

interface LevelButtonProps {
  readonly levelIndex: number;
  readonly name: string;
  readonly stars: number;
  readonly levelState: LevelState;
  readonly onSelect: (levelIndex: number) => void;
}

function LevelButton({ levelIndex, name, stars, levelState, onSelect }: LevelButtonProps) {
  const isLocked = levelState === "locked";
  const hint = isLocked ? lockedHint : name;
  const levelNumber = levelIndex + 1;
  const buttonClass = shellStyles.level({ state: levelState });
  const starRow = stars > 0 && (
    <span className={shellStyles.levelStars({ className: GAMIFIED })}>{"★".repeat(stars)}</span>
  );
  const handleSelect = () => onSelect(levelIndex);

  return (
    <button type={BUTTON_TYPE} disabled={isLocked} title={hint} onClick={handleSelect} className={buttonClass}>
      <span>
        {levelNumber}. {name}
      </span>
      {starRow}
    </button>
  );
}

interface GameLevelMapProps {
  readonly levels: GameDefinition["levels"];
  readonly progress: GameProgress;
  readonly currentIndex: number;
  readonly onSelect: (levelIndex: number) => void;
}

/** One button per level, coloured by whether it is the current, a cleared, an open or a locked one. */
export function GameLevelMap({ levels, progress, currentIndex, onSelect }: GameLevelMapProps) {
  const renderLevelButton = ({ id, name }: GameLevel<unknown>, levelIndex: number) => {
    const { [id]: stars = 0 } = progress;
    const levelState = levelStateOf({
      isCurrent: levelIndex === currentIndex,
      isCleared: stars > 0,
      isOpen: isUnlocked(levels, progress, levelIndex),
    });
    const buttonProps = { levelIndex, name, stars, levelState, onSelect };
    return <LevelButton key={id} {...buttonProps} />;
  };
  const levelButtons = levels.map(renderLevelButton);

  return <div className={shellStyles.levels()}>{levelButtons}</div>;
}
