"use client";

import React from "react";
import { times } from "lodash-es";
import gamesCopy from "@/data/copy/games.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import type { GameLevel } from "@/data/games/types";
import { overlay as s } from "./IsoGameShell.styles";

export type OverlayState =
  | { kind: "briefing" }
  | { kind: "won"; stars: number; note?: string; isLast: boolean }
  | { kind: "lost"; reason: string };

interface GameOverlayProps<S> {
  state: OverlayState;
  level: GameLevel<S>;
  levelNumber: number;
  onPlay: () => void;
  onNext: () => void;
  onMenu: () => void;
}

const Stars = ({ count }: { count: number }) => (
  <div className={s.stars()} aria-label={`${count} ${gamesCopy.starsLabel}`}>
    {times(3, (i) => <span key={i}>{i < count ? "★" : "☆"}</span>)}
  </div>
);

export function GameOverlay<S>({ state, level, levelNumber, onPlay, onNext, onMenu }: GameOverlayProps<S>) {
  const kicker = `${gamesCopy.levelLabel} ${levelNumber} · ${level.name}`;
  return (
    <div className={s.scrim()}>
      <div className={s.card()} role="dialog" aria-modal="false" aria-label={kicker}>
        <div className={s.kicker()}>{kicker}</div>
        {state.kind === "briefing" && (
          <>
            <h3 className={s.title()}>{level.name}</h3>
            <p className={s.body()}><RichMathText text={level.briefing} /></p>
            <p className={s.body()}>
              <strong>{gamesCopy.objectivePrefix}:</strong> <RichMathText text={level.objective} />
            </p>
            <div className={s.row()}>
              <button type="button" className={s.primary()} onClick={onPlay}>{gamesCopy.playLevelButton}</button>
              <button type="button" className={s.secondary()} onClick={onMenu}>{gamesCopy.menuButton}</button>
            </div>
          </>
        )}
        {state.kind === "won" && (
          <>
            <h3 className={s.title()}>{state.isLast ? gamesCopy.finishedBadge : gamesCopy.wonTitle}</h3>
            <Stars count={state.stars} />
            {state.note && <p className={s.body()}><RichMathText text={state.note} /></p>}
            <div className={s.insight()}>
              <div className={s.insightHeading()}>{gamesCopy.insightHeading}</div>
              <RichMathText text={level.insight} />
              {level.formula && <div className="mt-3 overflow-x-auto"><MathTex tex={level.formula} display /></div>}
            </div>
            <div className={s.row()}>
              {!state.isLast && (
                <button type="button" className={s.primary()} onClick={onNext}>{gamesCopy.nextLevelButton}</button>
              )}
              <button type="button" className={s.secondary()} onClick={onPlay}>{gamesCopy.retryButton}</button>
              <button type="button" className={s.secondary()} onClick={onMenu}>{gamesCopy.menuButton}</button>
            </div>
          </>
        )}
        {state.kind === "lost" && (
          <>
            <h3 className={s.title()}>{gamesCopy.lostTitle}</h3>
            <p className={s.body()}><RichMathText text={state.reason} /></p>
            <div className={s.row()}>
              <button type="button" className={s.primary()} onClick={onPlay}>{gamesCopy.retryButton}</button>
              <button type="button" className={s.secondary()} onClick={onMenu}>{gamesCopy.menuButton}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
