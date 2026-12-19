"use client";

import React from "react";
import { times } from "lodash-es";
import gamesCopy from "@/data/copy/games.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import type { GameLevel } from "@/data/games/types";
import { overlay as overlayStyles } from "./IsoGameShell.styles";

const { playLevelButton, retryButton, nextLevelButton, menuButton } = gamesCopy;
const { finishedBadge, wonTitle, lostTitle, insightHeading, objectivePrefix, starsLabel } = gamesCopy;
const MAX_STARS = 3;

interface CardActions {
  readonly onPlay: () => void;
  readonly onMenu: () => void;
}

interface CardButtonProps {
  readonly label: string;
  readonly onPress: () => void;
}

const PrimaryButton = ({ label, onPress }: CardButtonProps) => (
  <button type="button" className={overlayStyles.primary()} onClick={onPress}>
    {label}
  </button>
);

const SecondaryButton = ({ label, onPress }: CardButtonProps) => (
  <button type="button" className={overlayStyles.secondary()} onClick={onPress}>
    {label}
  </button>
);

const CardText = ({ text }: { readonly text: string }) => (
  <p className={overlayStyles.body()}>
    <RichMathText text={text} />
  </p>
);

const CardFormula = ({ tex }: { readonly tex: string }) => (
  <div className="mt-3 overflow-x-auto">
    <MathTex tex={tex} display />
  </div>
);

function Stars({ count }: { readonly count: number }) {
  const starGlyphs = times(MAX_STARS, (starIndex) => {
    const glyph = starIndex < count ? "★" : "☆";
    return <span key={starIndex}>{glyph}</span>;
  });
  return (
    <div className={overlayStyles.stars()} aria-label={`${count} ${starsLabel}`}>
      {starGlyphs}
    </div>
  );
}

interface BriefingCardProps extends CardActions {
  readonly level: GameLevel<unknown>;
}

/** What the level is about, before it starts. */
export function BriefingCard({ level, onPlay, onMenu }: BriefingCardProps) {
  const { name, briefing, objective } = level;
  return (
    <>
      <h3 className={overlayStyles.title()}>{name}</h3>
      <CardText text={briefing} />
      <p className={overlayStyles.body()}>
        <strong>{objectivePrefix}:</strong> <RichMathText text={objective} />
      </p>
      <div className={overlayStyles.row()}>
        <PrimaryButton label={playLevelButton} onPress={onPlay} />
        <SecondaryButton label={menuButton} onPress={onMenu} />
      </div>
    </>
  );
}

interface WonCardProps extends CardActions {
  readonly level: GameLevel<unknown>;
  readonly stars: number;
  readonly note?: string;
  readonly isLast: boolean;
  readonly onNext: () => void;
}

/** Stars earned, what the level taught, and the way on to the next one. */
export function WonCard({ level, stars, note, isLast, onPlay, onNext, onMenu }: WonCardProps) {
  const { insight, formula } = level;
  const title = isLast ? finishedBadge : wonTitle;
  const noteText = note && <CardText text={note} />;
  const formulaBlock = formula && <CardFormula tex={formula} />;
  const nextButton = !isLast && <PrimaryButton label={nextLevelButton} onPress={onNext} />;
  return (
    <>
      <h3 className={overlayStyles.title()}>{title}</h3>
      <Stars count={stars} />
      {noteText}
      <div className={overlayStyles.insight()}>
        <div className={overlayStyles.insightHeading()}>{insightHeading}</div>
        <RichMathText text={insight} />
        {formulaBlock}
      </div>
      <div className={overlayStyles.row()}>
        {nextButton}
        <SecondaryButton label={retryButton} onPress={onPlay} />
        <SecondaryButton label={menuButton} onPress={onMenu} />
      </div>
    </>
  );
}

interface LostCardProps extends CardActions {
  readonly reason: string;
}

/** Why the level was lost, with a fresh try one click away. */
export function LostCard({ reason, onPlay, onMenu }: LostCardProps) {
  return (
    <>
      <h3 className={overlayStyles.title()}>{lostTitle}</h3>
      <CardText text={reason} />
      <div className={overlayStyles.row()}>
        <PrimaryButton label={retryButton} onPress={onPlay} />
        <SecondaryButton label={menuButton} onPress={onMenu} />
      </div>
    </>
  );
}
