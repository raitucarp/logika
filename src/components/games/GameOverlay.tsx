"use client";

import React from "react";
import { match } from "ts-pattern";
import gamesCopy from "@/data/copy/games.json";
import type { GameLevel } from "@/data/games/types";
import { BriefingCard, LostCard, WonCard } from "./GameOverlayCards";
import { overlay as overlayStyles } from "./IsometricGameShell.styles";

interface WhenWonInput {
  stars: number;
  note?: string;
  isLast: boolean;
}

interface WhenLostInput {
  reason: string;
}

const { levelLabel } = gamesCopy;
/** The card covers only the board; the rest of the page stays in reach, so the dialog is not modal. */
const CARD_DIALOG = { role: "dialog", "aria-modal": "false" } as const;

export type OverlayState =
  | { readonly kind: "briefing" }
  | { readonly kind: "won"; readonly stars: number; readonly note?: string; readonly isLast: boolean }
  | { readonly kind: "lost"; readonly reason: string };

interface GameOverlayProps {
  readonly state: OverlayState;
  readonly level: GameLevel<unknown>;
  readonly levelNumber: number;
  readonly onPlay: () => void;
  readonly onNext: () => void;
  readonly onMenu: () => void;
}

export function GameOverlay({ state, level, levelNumber, onPlay, onNext, onMenu }: GameOverlayProps) {
  const kicker = `${levelLabel} ${levelNumber} · ${level.name}`;
  const whenBriefing = () => <BriefingCard level={level} onPlay={onPlay} onMenu={onMenu} />;
  const whenWon = ({ stars, note, isLast }: WhenWonInput) => {
    const result = { stars, note, isLast };
    return <WonCard level={level} {...result} onPlay={onPlay} onNext={onNext} onMenu={onMenu} />;
  };
  const whenLost = ({ reason }: WhenLostInput) => <LostCard reason={reason} onPlay={onPlay} onMenu={onMenu} />;
  const card = match(state)
    .with({ kind: "briefing" }, whenBriefing)
    .with({ kind: "won" }, whenWon)
    .with({ kind: "lost" }, whenLost)
    .exhaustive();

  return (
    <div className={overlayStyles.scrim()}>
      <div className={overlayStyles.card()} {...CARD_DIALOG} aria-label={kicker}>
        <div className={overlayStyles.kicker()}>{kicker}</div>
        {card}
      </div>
    </div>
  );
}
