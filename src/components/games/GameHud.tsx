"use client";

import React from "react";
import gamesCopy from "@/data/copy/games.json";
import { RichMathText } from "@/components/RichMathText";
import type { HudItem, ToastTone } from "./engine/types";
import { hud as hudStyles } from "./IsoGameShell.styles";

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
  <div className={hudStyles.toast({ tone })} role="status">
    <RichMathText text={text} />
  </div>
);

export function GameHud({ objective, levelNumber, levelCount, items, toast, onRestart, onMenu }: GameHudProps) {
  const hudChips = items.map((item) => <HudChip key={item.label} {...item} />);
  const toastBanner = toast && <ToastBanner key={toast.id} {...toast} />;

  return (
    <>
      <div className={hudStyles.bar()}>
        <div className={hudStyles.objective()}>
          <span className={hudStyles.objectiveLabel()}>
            {levelLabel} {levelNumber}/{levelCount}
          </span>
          <RichMathText text={objective} />
        </div>
        <div className={hudStyles.chips()} aria-live="polite">
          {hudChips}
        </div>
      </div>
      {toastBanner}
      <div className={hudStyles.actions()}>
        <button type="button" className={hudStyles.action()} onClick={onMenu}>
          {menuButton}
        </button>
        <button type="button" className={hudStyles.action()} onClick={onRestart}>
          {restartButton}
        </button>
      </div>
    </>
  );
}
