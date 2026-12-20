import { uniqWith } from "lodash-es";
import { match } from "ts-pattern";
import type { PropertiesArrow } from "@/data/schema/properties-lab";
import { type Witness } from "./prop-relation-math";

export interface WhenMissingLoopInput {
  x: string;
}

export interface WhenOneWayInput {
  x: string;
  y: string;
}

export interface WhenChainArrowsInput {
  x: string;
  y: string;
  z: string;
}

/** Arrows that take part in a counter-example: those present, and those whose absence breaks the badge. */
export interface WitnessArrows {
  readonly present: PropertiesArrow[];
  readonly missing: PropertiesArrow[];
}

const sameArrow = (firstArrow: PropertiesArrow, secondArrow: PropertiesArrow) =>
  firstArrow[0] === secondArrow[0] && firstArrow[1] === secondArrow[1];

const whenMissingLoop = ({ x }: WhenMissingLoopInput): WitnessArrows => ({ present: [], missing: [[x, x]] });

const whenLoop = ({ x }: WhenMissingLoopInput): WitnessArrows => ({ present: [[x, x]], missing: [] });

const whenOneWay = ({ x, y }: WhenOneWayInput): WitnessArrows => ({ present: [[x, y]], missing: [[y, x]] });

const whenTwoWay = ({ x, y }: WhenOneWayInput): WitnessArrows => ({
  present: uniqWith<PropertiesArrow>(
    [
      [x, y],
      [y, x],
    ],
    sameArrow
  ),
  missing: [],
});

const whenGap = ({ x, y }: WhenOneWayInput): WitnessArrows => ({
  present: [],
  missing: [
    [x, y],
    [y, x],
  ],
});

const whenChainArrows = ({ x, y, z }: WhenChainArrowsInput): WitnessArrows => ({
  present: uniqWith<PropertiesArrow>(
    [
      [x, y],
      [y, z],
    ],
    sameArrow
  ),
  missing: [[x, z]],
});

export function witnessArrows(witness: Witness | null): WitnessArrows {
  if (witness === null) return { present: [], missing: [] };
  return match(witness)
    .returnType<WitnessArrows>()
    .with({ kind: "missingLoop" }, whenMissingLoop)
    .with({ kind: "loop" }, whenLoop)
    .with({ kind: "oneWay" }, whenOneWay)
    .with({ kind: "twoWay" }, whenTwoWay)
    .with({ kind: "gap" }, whenGap)
    .with({ kind: "chain" }, whenChainArrows)
    .exhaustive();
}
