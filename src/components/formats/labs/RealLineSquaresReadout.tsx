"use client";

import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { RealLineSquaresConfiguration } from "@/data/schema/real-line-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill, parity, squareSlots, squares, type Squares } from "./real-line-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { realLine } from "./RealLineLabs.styles";

interface RenderTrailItemInput {
  floorSide: number;
  panelSide: number;
}

interface RealLineSquaresReadoutProps {
  readonly configuration: RealLineSquaresConfiguration;
  readonly picture: Squares;
  readonly trail: { floorSide: number; panelSide: number }[];
  readonly at: number;
}

/** What the board says: the four areas, the identity they obey, the verdict, the descent trail and the parity check. */
export function RealLineSquaresReadout({ configuration, picture, trail, at }: RealLineSquaresReadoutProps) {
  const slots = squareSlots(picture);
  const line = (template: string) => fill(template, slots);
  const isNotFitting = ({ isFitting }: Squares) => !isFitting;
  const whenNotFitting = () => ({ text: configuration.tooBigLine, tone: "warn" as const });
  const isNotOverlapping = ({ isOverlapping }: Squares) => !isOverlapping;
  const whenNotOverlapping = () => ({ text: configuration.apartLine, tone: "warn" as const });
  const isNearMiss = ({ gap }: Squares) => Math.abs(gap) === 1;
  const whenNearMiss = () => ({ text: configuration.nearMissLine, tone: "bound" as const });
  const otherwiseVerdict = () => ({ text: configuration.offLine, tone: "plain" as const });
  const verdict = match(picture)
    .when(isNotFitting, whenNotFitting)
    .when(isNotOverlapping, whenNotOverlapping)
    .when(isNearMiss, whenNearMiss)
    .otherwise(otherwiseVerdict);
  const parent = parity(picture.floorSide);
  const last = trail[trail.length - 1];

  const overlapNote = picture.isOverlapping ? (
    <>
      <br />
      <RichMathText text={line(configuration.overlapLine)} />
      <br />
      <RichMathText text={line(configuration.uncoveredLine)} />
      <br />
      <RichMathText text={line(configuration.identityLine)} />
    </>
  ) : null;
  const renderTrailItem = ({ floorSide, panelSide }: RenderTrailItemInput, index: number) => {
    const trailKey = `${floorSide}-${panelSide}`;
    return (
      <span key={trailKey} className={realLine.trailItem({ now: index === at })}>
        <RichMathText text={fill(configuration.trailRow, squareSlots(squares(floorSide, panelSide)))} />
      </span>
    );
  };
  const trailItems = map(trail, renderTrailItem);
  const trailEnd = last ? (
    <RichLine
      className={realLine.note()}
      text={fill(configuration.trailEnd, squareSlots(squares(last.floorSide, last.panelSide)))}
    />
  ) : null;
  const parityText = fill(parent.isOdd ? configuration.parityOdd : configuration.parityEven, {
    ...slots,
    r: parent.r,
    rr2: parent.rr2,
  });
  return (
    <div className={realLine.panel()}>
      <p className={realLine.step()}>
        <RichMathText text={line(configuration.floorLine)} />
        <br />
        <RichMathText text={line(configuration.panelsLine)} />
        {overlapNote}
      </p>
      <RichLine className={realLine.step({ tone: verdict.tone })} text={line(verdict.text)} />
      <RichLine className={realLine.verdict()} text={configuration.exactNote} />

      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.trailTitle}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={realLine.trail()}>{trailItems}</div>
        {trailEnd}
      </LabelledRow>

      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.parityTitle}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <RichLine className={realLine.note()} text={parityText} />
      </LabelledRow>
    </div>
  );
}
