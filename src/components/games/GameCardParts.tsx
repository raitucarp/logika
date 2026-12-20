"use client";

import React from "react";
import { times } from "lodash-es";
import gamesCopy from "@/data/copy/games.json";
import { BUTTON_TYPE, GAMIFIED } from "@/components/ui/attributes";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import type { GameLevel } from "@/data/games/types";
import { overlay as overlayStyles } from "./IsoGameShell.styles";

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

export const PrimaryButton = ({ label, onPress }: CardButtonProps) => (
  <button type={BUTTON_TYPE} className={overlayStyles.primary()} onClick={onPress}>
    {label}
  </button>
);

export const SecondaryButton = ({ label, onPress }: CardButtonProps) => (
  <button type={BUTTON_TYPE} className={overlayStyles.secondary()} onClick={onPress}>
    {label}
  </button>
);

export const CardText = ({ text }: { readonly text: string }) => (
  <p className={overlayStyles.body()}>
    <RichMathText text={text} />
  </p>
);

const CardFormula = ({ tex }: { readonly tex: string }) => (
  <div className={FORMULA_CLASS_NAME}>
    <MathTex tex={tex} display={IS_DISPLAY_FORMULA} />
  </div>
);

export function Stars({ count }: { readonly count: number }) {
  const starGlyphs = times(MAX_STARS, (starIndex) => {
    const glyph = starIndex < count ? "★" : "☆";
    return <span key={starIndex}>{glyph}</span>;
  });
  const starsAria = `${count} ${starsLabel}`;
  return (
    <div className={overlayStyles.stars({ className: GAMIFIED })} aria-label={starsAria}>
      {starGlyphs}
    </div>
  );
}

export const CardRow = ({ children }: { readonly children: React.ReactNode }) => <div className={overlayStyles.row()}>{children}</div>;
export const CardTitle = ({ text }: { readonly text: string }) => <h3 className={overlayStyles.title()}>{text}</h3>;

export const ObjectiveLine = ({ objective }: { readonly objective: string }) => (
  <p className={overlayStyles.body()}>
    <strong>{objectivePrefix}:</strong> <RichMathText text={objective} />
  </p>
);

/** What the level taught, with its formula when it has one. */
export function InsightBox({ insight, formula }: Pick<GameLevel<unknown>, "insight" | "formula">) {
  const formulaBlock = formula && <CardFormula tex={formula} />;
  return (
    <div className={overlayStyles.insight()}>
      <div className={overlayStyles.insightHeading()}>{insightHeading}</div>
      <RichMathText text={insight} />
      {formulaBlock}
    </div>
  );
}
