"use client";

import React from "react";
import { times } from "lodash-es";
import gamesCopy from "@/data/copy/games.json";
import { BUTTON_TYPE, GAMIFIED } from "@/components/ui/attributes";
import { MathTex } from "@/components/MathTex";
import { useHydrated } from "@/components/ui/use-hydrated";
import { RichMathText } from "@/components/RichMathText";
import type { GameLevel } from "@/data/games/types";
import { overlay as overlayStyles } from "./IsometricGameShell.styles";

/** The titles, lines and buttons the level cards (briefing, won, lost) are laid out with. */
const { insightHeading, objectivePrefix, starsLabel } = gamesCopy;
const MAX_STARS = 3;
const FORMULA_CLASS_NAME = "mt-3 overflow-x-auto";
/** The level's formula stands on a line of its own. */
const IS_DISPLAY_FORMULA = true;

interface CardButtonProps {
  readonly label: string;
  readonly onPress: () => void;
}

/** Disabled until the page answers clicks, so an early press is never lost without a sign. */
export function PrimaryButton({ label, onPress }: CardButtonProps) {
  const isHydrated = useHydrated();
  return (
    <button type={BUTTON_TYPE} disabled={!isHydrated} className={overlayStyles.primary()} onClick={onPress}>
      {label}
    </button>
  );
}

export function SecondaryButton({ label, onPress }: CardButtonProps) {
  const isHydrated = useHydrated();
  return (
    <button type={BUTTON_TYPE} disabled={!isHydrated} className={overlayStyles.secondary()} onClick={onPress}>
      {label}
    </button>
  );
}

interface CardTextProps {
  readonly text: string;
}

export const CardText = ({ text }: CardTextProps) => (
  <p className={overlayStyles.body()}>
    <RichMathText text={text} />
  </p>
);

interface CardFormulaProps {
  readonly tex: string;
}

const CardFormula = ({ tex }: CardFormulaProps) => (
  <div className={FORMULA_CLASS_NAME}>
    <MathTex tex={tex} display={IS_DISPLAY_FORMULA} />
  </div>
);

interface StarsProps {
  readonly count: number;
}

export function Stars({ count }: StarsProps) {
  const renderStarGlyph = (starIndex: number) => {
    const glyph = starIndex < count ? "★" : "☆";
    return <span key={starIndex}>{glyph}</span>;
  };
  const starGlyphs = times(MAX_STARS, renderStarGlyph);
  const starsAria = `${count} ${starsLabel}`;
  return (
    <div className={overlayStyles.stars({ className: GAMIFIED })} aria-label={starsAria}>
      {starGlyphs}
    </div>
  );
}

interface CardRowProps {
  readonly children: React.ReactNode;
}

export const CardRow = ({ children }: CardRowProps) => <div className={overlayStyles.row()}>{children}</div>;
export const CardTitle = ({ text }: CardTextProps) => <h3 className={overlayStyles.title()}>{text}</h3>;

interface ObjectiveLineProps {
  readonly objective: string;
}

export const ObjectiveLine = ({ objective }: ObjectiveLineProps) => (
  <p className={overlayStyles.body()}>
    <strong>{objectivePrefix}:</strong> <RichMathText text={objective} />
  </p>
);

type InsightBoxProps = Pick<GameLevel<unknown>, "insight" | "formula">;

/** What the level taught, with its formula when it has one. */
export function InsightBox({ insight, formula }: InsightBoxProps) {
  const formulaBlock = formula && <CardFormula tex={formula} />;
  return (
    <div className={overlayStyles.insight()}>
      <div className={overlayStyles.insightHeading()}>{insightHeading}</div>
      <RichMathText text={insight} />
      {formulaBlock}
    </div>
  );
}
