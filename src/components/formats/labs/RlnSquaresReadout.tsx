"use client";

import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { RlnSquaresConfig } from "@/data/schema/real-line-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill, parity, squareSlots, squares, type Squares } from "./rln-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { rln } from "./RealLineLabs.styles";

interface RlnSquaresReadoutProps {
  readonly config: RlnSquaresConfig;
  readonly picture: Squares;
  readonly trail: { m: number; n: number }[];
  readonly at: number;
}

/** What the board says: the four areas, the identity they obey, the verdict, the descent trail and the parity check. */
export function RlnSquaresReadout({ config, picture, trail, at }: RlnSquaresReadoutProps) {
  const slots = squareSlots(picture);
  const line = (template: string) => fill(template, slots);
  const verdict = match(picture)
    .when(
      ({ isFitting }) => !isFitting,
      () => ({ text: config.tooBigLine, tone: "warn" as const }),
    )
    .when(
      ({ isOverlapping }) => !isOverlapping,
      () => ({ text: config.apartLine, tone: "warn" as const }),
    )
    .when(
      ({ gap }) => Math.abs(gap) === 1,
      () => ({ text: config.nearMissLine, tone: "bound" as const }),
    )
    .otherwise(() => ({ text: config.offLine, tone: "plain" as const }));
  const par = parity(picture.m);
  const last = trail[trail.length - 1];

  const overlapNote = picture.isOverlapping ? (
    <>
      <br />
      <RichMathText text={line(config.overlapLine)} />
      <br />
      <RichMathText text={line(config.uncoveredLine)} />
      <br />
      <RichMathText text={line(config.identityLine)} />
    </>
  ) : null;
  const trailItems = map(trail, ({ m, n }, i) => {
    const trailKey = `${m}-${n}`;
    return (
      <span key={trailKey} className={rln.trailItem({ now: i === at })}>
        <RichMathText text={fill(config.trailRow, squareSlots(squares(m, n)))} />
      </span>
    );
  });
  const trailEnd = last ? <RichLine className={rln.note()} text={fill(config.trailEnd, squareSlots(squares(last.m, last.n)))} /> : null;
  const parityText = fill(par.isOdd ? config.parityOdd : config.parityEven, { ...slots, r: par.r, rr2: par.rr2 });
  return (
    <div className={rln.panel()}>
      <p className={rln.step()}>
        <RichMathText text={line(config.floorLine)} />
        <br />
        <RichMathText text={line(config.panelsLine)} />
        {overlapNote}
      </p>
      <RichLine className={rln.step({ tone: verdict.tone })} text={line(verdict.text)} />
      <RichLine className={rln.verdict()} text={config.exactNote} />

      <LabelledRow className={LAB_STACKS.regular} label={config.trailTitle} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={rln.trail()}>{trailItems}</div>
        {trailEnd}
      </LabelledRow>

      <LabelledRow className={LAB_STACKS.regular} label={config.parityTitle} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <RichLine className={rln.note()} text={parityText} />
      </LabelledRow>
    </div>
  );
}
