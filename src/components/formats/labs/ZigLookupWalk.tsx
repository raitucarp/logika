"use client";

import React from "react";
import { concat, isEmpty, map, size, slice, takeRight } from "lodash-es";
import type { ZigLookupConfiguration } from "@/data/schema/zigzag-lab";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import {
  fillSlots,
  legsBefore,
  legsTo,
  legsTotal,
  panSlots,
  zigCode,
  zigPan,
  type DiagonalLeg,
  type Pan,
} from "./zig-math";
import { zig } from "./ZigzagLabs.styles";

/** Long walks show their first and last diagonals only. */
const SHOWN = 10;
const shorten = (legs: DiagonalLeg[]): (DiagonalLeg | null)[] =>
  size(legs) <= SHOWN ? legs : concat<DiagonalLeg | null>(slice(legs, 0, 4), [null], takeRight(legs, 3));

interface LegsProps {
  readonly legs: DiagonalLeg[];
  readonly template: string;
}

function Legs({ legs, template }: LegsProps) {
  const renderLegChip = (leg: DiagonalLeg | null, index: number) => {
    const legKey = leg ? leg.diagonal : `gap${index}`;
    const legText = leg ? fillSlots(template, { d: leg.diagonal, size: leg.size }) : "…";
    return (
      <span key={legKey} className={zig.leg()}>
        {legText}
      </span>
    );
  };
  const legChips = map(shorten(legs), renderLegChip);
  return <div className={zig.legs()}>{legChips}</div>;
}

interface ZigPanWalkProps {
  readonly configuration: ZigLookupConfiguration;
  readonly pan: Pan;
}

/** Pan → number: count the whole diagonals before the pan's own, then step down its diagonal. */
export function ZigPanWalk({ configuration, pan }: ZigPanWalkProps) {
  const legs = legsBefore(pan);
  const diagonalIndex = pan.row + pan.column;
  const tallyNumber = zigCode(pan);
  const slots = { ...panSlots(pan), d: diagonalIndex, last: diagonalIndex - 1, k: tallyNumber, total: legsTotal(legs) };
  const beforeText = isEmpty(legs) ? configuration.noneBefore : fillSlots(configuration.beforeTemplate, slots);
  return (
    <div className={zig.panel()}>
      <RichLine text={fillSlots(configuration.diagonalTemplate, slots)} />
      <Legs legs={legs} template={configuration.legTemplate} />
      <RichLine text={beforeText} />
      <RichLine text={fillSlots(configuration.insideTemplate, slots)} />
      <FormulaBox className={zig.formula()} tex={fillSlots(configuration.codeTex, slots)} />
    </div>
  );
}

interface ZigNumberWalkProps {
  readonly configuration: ZigLookupConfiguration;
  readonly tallyNumber: number;
}

/** Number → pan: take whole diagonals off k while it still has enough, and what is left says how far down the next diagonal to go. */
export function ZigNumberWalk({ configuration, tallyNumber }: ZigNumberWalkProps) {
  const legs = legsTo(tallyNumber);
  const pan = zigPan(tallyNumber);
  const total = legsTotal(legs);
  const slots = { ...panSlots(pan), k: tallyNumber, total, rest: tallyNumber - total, d: pan.row + pan.column };
  return (
    <div className={zig.panel()}>
      <RichLine text={fillSlots(configuration.numberIntro, slots)} />
      <Legs legs={legs} template={configuration.legTemplate} />
      <RichLine text={fillSlots(configuration.remainderTemplate, slots)} />
      <FormulaBox className={zig.formula()} tex={fillSlots(configuration.panTex, slots)} />
    </div>
  );
}
