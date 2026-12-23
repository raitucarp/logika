"use client";

import React from "react";
import gamesCopy from "@/data/copy/games.json";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, POLITE_UPDATES, STATUS_ROLE } from "@/components/ui/attributes";
import type { HudItem, ToastTone } from "./engine/types";
import { hud as hudStyles } from "./IsometricGameShell.styles";

const { levelLabel, menuButton, restartButton } = gamesCopy;

export interface GameToast {
  readonly id: number;
  readonly text: string;
  readonly tone: ToastTone;
}

interface GameHudProps {
  readonly objective: string;
  readonly levelNumber: number;
  readonly levelCount: number;
  readonly items: readonly HudItem[];
  readonly toast: GameToast | null;
  readonly onRestart: () => void;
  readonly onMenu: () => void;
}

const HudChip = ({ label, value, tone = "default" }: HudItem) => (
  <span className={hudStyles.chip({ tone })}>
    <span className={hudStyles.chipLabel()}>{label}</span>
    {value}
  </span>
);

const ToastBanner = ({ text, tone }: GameToast) => (
  <div className={hudStyles.toast({ tone })} role={STATUS_ROLE}>
    <RichMathText text={text} />
  </div>
);

/** Labels floating over a scene keep clear of the goal and the chips. */
const IS_LABEL_OBSTACLE = true;

type GoalBarProps = Pick<GameHudProps, "objective" | "levelNumber" | "levelCount" | "items">;

/** The level's goal, and what the game counts while it is played. */
function GoalBar({ objective, levelNumber, levelCount, items }: GoalBarProps) {
  const renderHudChip = (item: HudItem) => <HudChip key={item.label} {...item} />;
  const hudChips = items.map(renderHudChip);
  return (
    <div className={hudStyles.bar()}>
      <div className={hudStyles.objective()} data-label-obstacle={IS_LABEL_OBSTACLE}>
        <span className={hudStyles.objectiveLabel()}>
          {levelLabel} {levelNumber}/{levelCount}
        </span>
        <RichMathText text={objective} />
      </div>
      <div className={hudStyles.chips()} aria-live={POLITE_UPDATES} data-label-obstacle={IS_LABEL_OBSTACLE}>
        {hudChips}
      </div>
    </div>
  );
}

interface HudButtonProps {
  readonly label: string;
  readonly onPress: () => void;
}

const HudButton = ({ label, onPress }: HudButtonProps) => (
  <button type={BUTTON_TYPE} className={hudStyles.action()} onClick={onPress}>
    {label}
  </button>
);

/** Everything printed over a level in play: the goal, a passing message, and the way out. */
export function GameHud({ toast, onRestart, onMenu, ...goal }: GameHudProps) {
  const toastBanner = toast && <ToastBanner key={toast.id} {...toast} />;

  return (
    <>
      <GoalBar {...goal} />
      {toastBanner}
      <div className={hudStyles.actions()}>
        <HudButton label={menuButton} onPress={onMenu} />
        <HudButton label={restartButton} onPress={onRestart} />
      </div>
    </>
  );
}
