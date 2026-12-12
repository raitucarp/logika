"use client";

import React from "react";
import gamesCopy from "@/data/copy/games.json";
import { RichMathText } from "@/components/RichMathText";
import type { HudItem, ToastTone } from "./engine/types";
import { hud as s } from "./IsoGameShell.styles";

interface GameHudProps {
  objective: string;
  levelNumber: number;
  levelCount: number;
  items: HudItem[];
  toast: { text: string; tone: ToastTone; id: number } | null;
  onRestart: () => void;
  onMenu: () => void;
}

export function GameHud({ objective, levelNumber, levelCount, items, toast, onRestart, onMenu }: GameHudProps) {
  return (
    <>
      <div className={s.bar()}>
        <div className={s.objective()}>
          <span className={s.objectiveLabel()}>
            {gamesCopy.levelLabel} {levelNumber}/{levelCount}
          </span>
          <RichMathText text={objective} />
        </div>
        <div className={s.chips()} aria-live="polite">
          {items.map((item) => (
            <span key={item.label} className={s.chip({ tone: item.tone ?? "default" })}>
              <span className={s.chipLabel()}>{item.label}</span>
              {item.value}
            </span>
          ))}
        </div>
      </div>
      {toast && (
        <div key={toast.id} className={s.toast({ tone: toast.tone })} role="status">
          <RichMathText text={toast.text} />
        </div>
      )}
      <div className={s.actions()}>
        <button type="button" className={s.action()} onClick={onMenu}>
          {gamesCopy.menuButton}
        </button>
        <button type="button" className={s.action()} onClick={onRestart}>
          {gamesCopy.restartButton}
        </button>
      </div>
    </>
  );
}
