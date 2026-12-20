"use client";

import React from "react";
import { GiConsoleController } from "react-icons/gi";
import { ceil, sumBy } from "lodash-es";
import gamesCopy from "@/data/copy/games.json";
import { RichMathText } from "@/components/RichMathText";
import { GAMIFIED, ICON_SIZES } from "@/components/ui/attributes";
import { heading, pill, surface } from "@/components/ui/recipes";
import { joinClassNames } from "@/lib/class-names";
import type { GameDefinition, GameLevel } from "@/data/games/types";
import { totalStars, type GameProgress } from "./game-progress";
import { GameLevelMap } from "./GameLevelMap";
import { shell as shellStyles } from "./IsometricGameShell.styles";

const { kicker, estimatedPrefix, minutesSuffix, totalStarsPrefix, controlsHeading, learnsHeading, levelMapHeading } =
  gamesCopy;
const STARS_PER_LEVEL = 3;
const SECONDS_PER_MINUTE = 60;

const CLASS_NAMES = {
  root: surface({ padding: "lg", className: "editorial-grid-bg" }),
  kicker: joinClassNames(pill({ tone: "solid", mono: true, weight: "bold" }), "gap-1.5"),
  title: joinClassNames(heading({ level: "format" }), "mt-3 font-black tracking-tight"),
  subtitle: "mt-1 text-base font-semibold text-ink-soft",
  premise: "mt-4 text-sm leading-relaxed text-ink-muted sm:text-base",
  meta: joinClassNames(shellStyles.meta(), "mt-4"),
  minutes: pill({ tone: "secondary", size: "sm" }),
  stars: pill({ tone: "gold", size: "sm", className: GAMIFIED }),
  rules: "space-y-5",
  levelMapHeading: joinClassNames(shellStyles.listHeading(), "mt-6"),
  outro: surface({ variant: "inset", radius: "2xl", padding: "sm", className: "mt-6" }),
  outroTitle: "font-display text-lg font-bold",
  outroBody: "mt-1 text-sm leading-relaxed text-ink-muted",
} as const;

interface RuleListProps {
  readonly title: string;
  readonly rules: readonly string[];
}

const renderRuleItem = (rule: string) => (
  <li key={rule}>
    • <RichMathText text={rule} />
  </li>
);

function RuleList({ title, rules }: RuleListProps) {
  const ruleItems = rules.map(renderRuleItem);
  return (
    <div>
      <div className={shellStyles.listHeading()}>{title}</div>
      <ul className={shellStyles.list()}>{ruleItems}</ul>
    </div>
  );
}

const GameOutro = ({ title, body }: GameDefinition["outro"]) => (
  <div className={CLASS_NAMES.outro}>
    <div className={CLASS_NAMES.outroTitle}>{title}</div>
    <p className={CLASS_NAMES.outroBody}>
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

type GameMetaProps = Pick<GameIntroProps, "game" | "progress">;

/** How long the game takes, and how many of its stars are earned. */
function GameMeta({ game: { levels }, progress }: GameMetaProps) {
  const totalSeconds = sumBy(levels, "estimatedSeconds");
  const minutes = ceil(totalSeconds / SECONDS_PER_MINUTE);
  const earnedStars = totalStars(levels, progress);
  const availableStars = levels.length * STARS_PER_LEVEL;
  return (
    <div className={CLASS_NAMES.meta}>
      <span className={CLASS_NAMES.minutes}>
        {estimatedPrefix} ±{minutes} {minutesSuffix}
      </span>
      <span className={CLASS_NAMES.stars}>
        {totalStarsPrefix}: {earnedStars}/{availableStars}
      </span>
    </div>
  );
}

/** What kind of game it is, its name and the story it starts from. */
const GamePremise = ({ game, progress }: GameMetaProps) => (
  <div>
    <span className={CLASS_NAMES.kicker}>
      <GiConsoleController className={ICON_SIZES.sm} /> {kicker} · {game.genre}
    </span>
    <h1 className={CLASS_NAMES.title}>{game.title}</h1>
    <p className={CLASS_NAMES.subtitle}>{game.subtitle}</p>
    <p className={CLASS_NAMES.premise}>
      <RichMathText text={game.premise} />
    </p>
    <GameMeta game={game} progress={progress} />
  </div>
);

/** The card above the board: the game's story, its rules, what it teaches, and its levels. */
export function GameIntro({ game, progress, currentIndex, onSelect }: GameIntroProps) {
  const { controls, learns, outro, levels } = game;
  const isLevelCleared = ({ id }: GameLevel<unknown>) => progress[id];
  const hasClearedAll = levels.every(isLevelCleared);
  const outroCard = hasClearedAll && <GameOutro {...outro} />;

  return (
    <header className={CLASS_NAMES.root}>
      <div className={shellStyles.header()}>
        <GamePremise game={game} progress={progress} />
        <div className={CLASS_NAMES.rules}>
          <RuleList title={controlsHeading} rules={controls} />
          <RuleList title={learnsHeading} rules={learns} />
        </div>
      </div>
      <div className={CLASS_NAMES.levelMapHeading}>{levelMapHeading}</div>
      <GameLevelMap levels={levels} progress={progress} currentIndex={currentIndex} onSelect={onSelect} />
      {outroCard}
    </header>
  );
}
