"use client";

import React from "react";
import { GiConsoleController } from "react-icons/gi";
import { ceil, sumBy } from "lodash-es";
import gamesCopy from "@/data/copy/games.json";
import { RichMathText } from "@/components/RichMathText";
import { heading, pill, surface } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import type { GameDefinition } from "@/data/games/types";
import { totalStars, type GameProgress } from "./game-progress";
import { GameLevelMap } from "./GameLevelMap";
import { shell as shellStyles } from "./IsoGameShell.styles";

const { kicker, estimatedPrefix, minutesSuffix, totalStarsPrefix } = gamesCopy;
const { controlsHeading, learnsHeading, levelMapHeading } = gamesCopy;
const STARS_PER_LEVEL = 3;
const SECONDS_PER_MINUTE = 60;

const introClass = surface({ padding: "lg", className: "editorial-grid-bg" });
const kickerClass = cn(pill({ tone: "solid", mono: true, weight: "bold" }), "gap-1.5");
const titleClass = cn(heading({ level: "format" }), "mt-3 font-black tracking-tight");
const metaClass = cn(shellStyles.meta(), "mt-4");
const minutesClass = pill({ tone: "secondary", size: "sm" });
const starsClass = pill({ tone: "gold", size: "sm" });
const levelMapHeadingClass = cn(shellStyles.listHeading(), "mt-6");
const outroClass = surface({ variant: "inset", radius: "2xl", padding: "sm", className: "mt-6" });

interface RuleListProps {
  readonly title: string;
  readonly rules: readonly string[];
}

function RuleList({ title, rules }: RuleListProps) {
  const ruleItems = rules.map((rule) => (
    <li key={rule}>
      • <RichMathText text={rule} />
    </li>
  ));
  return (
    <div>
      <div className={shellStyles.listHeading()}>{title}</div>
      <ul className={shellStyles.list()}>{ruleItems}</ul>
    </div>
  );
}

const GameOutro = ({ title, body }: GameDefinition["outro"]) => (
  <div className={outroClass}>
    <div className="font-display text-lg font-bold">{title}</div>
    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
      <RichMathText text={body} />
    </p>
  </div>
);

interface GameIntroProps {
  readonly game: GameDefinition;
  readonly progress: GameProgress;
  readonly currentIndex: number;
  readonly onSelect: (levelIndex: number) => void;
}

export function GameIntro({ game, progress, currentIndex, onSelect }: GameIntroProps) {
  const { title, subtitle, genre, premise, controls, learns, outro, levels } = game;
  const totalSeconds = sumBy(levels, "estimatedSeconds");
  const minutes = ceil(totalSeconds / SECONDS_PER_MINUTE);
  const earnedStars = totalStars(levels, progress);
  const availableStars = levels.length * STARS_PER_LEVEL;
  const hasClearedAll = levels.every(({ id }) => progress[id]);
  const outroCard = hasClearedAll && <GameOutro {...outro} />;

  return (
    <header className={introClass}>
      <div className={shellStyles.header()}>
        <div>
          <span className={kickerClass}>
            <GiConsoleController className="h-3.5 w-3.5" /> {kicker} · {genre}
          </span>
          <h1 className={titleClass}>{title}</h1>
          <p className="mt-1 text-base font-semibold text-ink-soft">{subtitle}</p>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
            <RichMathText text={premise} />
          </p>
          <div className={metaClass}>
            <span className={minutesClass}>
              {estimatedPrefix} ±{minutes} {minutesSuffix}
            </span>
            <span className={starsClass}>
              {totalStarsPrefix}: {earnedStars}/{availableStars}
            </span>
          </div>
        </div>
        <div className="space-y-5">
          <RuleList title={controlsHeading} rules={controls} />
          <RuleList title={learnsHeading} rules={learns} />
        </div>
      </div>
      <div className={levelMapHeadingClass}>{levelMapHeading}</div>
      <GameLevelMap levels={levels} progress={progress} currentIndex={currentIndex} onSelect={onSelect} />
      {outroCard}
    </header>
  );
}
