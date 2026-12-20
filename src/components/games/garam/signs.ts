import { compact, constant, flatMap, map, uniqWith } from "lodash-es";
import { match } from "ts-pattern";
import { edgesOf, GHOST, PAN, type FieldFrame } from "./layout";
import { samePan } from "./order";
import { inWindow } from "./rules";
import { fill, panName } from "./text";
import type { Labels, Pan, Specification, Round } from "./types";

/**
 * Mas Hasan's stakes beyond the visible edge. A stake stands on the faded
 * strip where the pan's row (or column) leaves the window; when the pan
 * lies further out than the strip, an arrow on the stake points on. The
 * board names the pan.
 */

export type Measure = (text: string, size: number) => number;

export interface FlagSign {
  readonly pan: Pan;
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly width: number;
}

const listRoundFlags = (round: Round) => (round.kind === "ask" ? compact([round.flag]) : (round.flags ?? []));

/** Every stake of the level (questions and raking rounds). */
export const flagsOf = ({ rounds }: Specification): Pan[] => uniqWith(flatMap(rounds, listRoundFlags), samePan);

export function flagSign(
  specification: Specification,
  labels: Labels,
  fieldFrame: FieldFrame,
  measure: Measure,
  size: number,
  pan: Pan
): FlagSign | null {
  const { rows, columns } = fieldFrame;
  if (inWindow(rows, columns, pan)) return null;
  const edges = edgesOf(fieldFrame);
  const [row, column] = pan;
  const isRight = column >= columns;
  const isBelow = row >= rows;
  const isFurther = column > columns || row > rows;
  const template = match(isRight)
    .when(constant(isRight && isBelow), constant(labels.flagCorner))
    .when(constant(isRight), constant(labels.flagRight))
    .otherwise(constant(labels.flagDown));
  const text = isFurther ? fill(template, { pan: panName(specification, labels, pan) }) : "";
  const width = text ? measure(text, size) : 0;
  const strip = (1 - PAN + GHOST) / 2;
  const x = isRight ? edges.right + strip : fieldFrame.x(column);
  const z = isBelow ? edges.bottom + strip : fieldFrame.z(row);
  return { pan, text, x, y: 0.75, z, width };
}

export const flagSigns = (
  specification: Specification,
  labels: Labels,
  fieldFrame: FieldFrame,
  measure: Measure,
  size: number
) => {
  const createFlagSign = (pan: Pan) => flagSign(specification, labels, fieldFrame, measure, size, pan);
  return compact(map(flagsOf(specification), createFlagSign));
};
