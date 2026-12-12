"use client";

import React from "react";
import { GiConsoleController } from "react-icons/gi";
import { ceil, sumBy } from "lodash-es";
import gamesCopy from "@/data/copy/games.json";
import { RichMathText } from "@/components/RichMathText";
import { heading, pill, surface } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import type { GameDefinition } from "@/data/games/types";
import { isUnlocked, totalStars, type GameProgress } from "./game-progress";
import { shell as s } from "./IsoGameShell.styles";

interface GameIntroProps {
  game: GameDefinition;
  progress: GameProgress;
  currentIndex: number;
  onSelect: (idx: number) => void;
}

export function GameIntro({ game, progress, currentIndex, onSelect }: GameIntroProps) {
  const minutes = ceil(sumBy(game.levels, "estimatedSeconds") / 60);
  const allCleared = game.levels.every((lvl) => progress[lvl.id]);
  const levelState = (idx: number) =>
    idx === currentIndex
      ? "current"
      : progress[game.levels[idx].id]
        ? "cleared"
        : isUnlocked(game.levels, progress, idx)
          ? "open"
          : "locked";

  return (
    <header className={surface({ padding: "lg", className: "editorial-grid-bg" })}>
      <div className={s.header()}>
        <div>
          <span className={cn(pill({ tone: "solid", mono: true, weight: "bold" }), "gap-1.5")}>
            <GiConsoleController className="h-3.5 w-3.5" /> {gamesCopy.kicker} · {game.genre}
          </span>
          <h1 className={cn(heading({ level: "format" }), "mt-3 font-black tracking-tight")}>{game.title}</h1>
          <p className="mt-1 text-base font-semibold text-ink-soft">{game.subtitle}</p>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
            <RichMathText text={game.premise} />
          </p>
          <div className={cn(s.meta(), "mt-4")}>
            <span className={pill({ tone: "secondary", size: "sm" })}>
              {gamesCopy.estimatedPrefix} ±{minutes} {gamesCopy.minutesSuffix}
            </span>
            <span className={pill({ tone: "gold", size: "sm" })}>
              {gamesCopy.totalStarsPrefix}: {totalStars(game.levels, progress)}/{game.levels.length * 3}
            </span>
          </div>
        </div>
        <div className="space-y-5">
          <div>
            <div className={s.listHeading()}>{gamesCopy.controlsHeading}</div>
            <ul className={s.list()}>{game.controls.map((c) => <li key={c}>• <RichMathText text={c} /></li>)}</ul>
          </div>
          <div>
            <div className={s.listHeading()}>{gamesCopy.learnsHeading}</div>
            <ul className={s.list()}>{game.learns.map((c) => <li key={c}>• <RichMathText text={c} /></li>)}</ul>
          </div>
        </div>
      </div>
      <div className={cn(s.listHeading(), "mt-6")}>{gamesCopy.levelMapHeading}</div>
      <div className={s.levels()}>
        {game.levels.map((lvl, idx) => {
          const state = levelState(idx);
          return (
            <button
              key={lvl.id}
              type="button"
              disabled={state === "locked"}
              title={state === "locked" ? gamesCopy.lockedHint : lvl.name}
              onClick={() => onSelect(idx)}
              className={s.level({ state })}
            >
              <span>{idx + 1}. {lvl.name}</span>
              {progress[lvl.id] ? <span className={s.levelStars()}>{"★".repeat(progress[lvl.id])}</span> : null}
            </button>
          );
        })}
      </div>
      {allCleared && (
        <div className={surface({ variant: "inset", radius: "2xl", padding: "sm", className: "mt-6" })}>
          <div className="font-display text-lg font-bold">{game.outro.title}</div>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted"><RichMathText text={game.outro.body} /></p>
        </div>
      )}
    </header>
  );
}
