"use client";

import React from "react";
import gamesCopy from "@/data/copy/games.json";
import type { GameLevel } from "@/data/games/types";
import {
  CardRow,
  CardText,
  CardTitle,
  InsightBox,
  ObjectiveLine,
  PrimaryButton,
  SecondaryButton,
  Stars,
} from "./GameCardParts";

const { playLevelButton, retryButton, nextLevelButton, menuButton, finishedBadge, wonTitle, lostTitle } = gamesCopy;

interface CardActions {
  readonly onPlay: () => void;
  readonly onMenu: () => void;
}

interface BriefingCardProps extends CardActions {
  readonly level: GameLevel<unknown>;
}

/** What the level is about, before it starts. */
export function BriefingCard({ level, onPlay, onMenu }: BriefingCardProps) {
  const { name, briefing, objective } = level;
  return (
    <>
      <CardTitle text={name} />
      <CardText text={briefing} />
      <ObjectiveLine objective={objective} />
      <CardRow>
        <PrimaryButton label={playLevelButton} onPress={onPlay} />
        <SecondaryButton label={menuButton} onPress={onMenu} />
      </CardRow>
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
  const nextButton = !isLast && <PrimaryButton label={nextLevelButton} onPress={onNext} />;
  return (
    <>
      <CardTitle text={title} />
      <Stars count={stars} />
      {noteText}
      <InsightBox insight={insight} formula={formula} />
      <CardRow>
        {nextButton}
        <SecondaryButton label={retryButton} onPress={onPlay} />
        <SecondaryButton label={menuButton} onPress={onMenu} />
      </CardRow>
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
      <CardTitle text={lostTitle} />
      <CardText text={reason} />
      <CardRow>
        <PrimaryButton label={retryButton} onPress={onPlay} />
        <SecondaryButton label={menuButton} onPress={onMenu} />
      </CardRow>
    </>
  );
}
