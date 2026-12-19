import { compact, flatMap, map, uniqWith } from "lodash-es";
import { match } from "ts-pattern";
import { edgesOf, GHOST, PAN, type FieldFrame } from "./layout";
import { samePan } from "./order";
import { inWindow } from "./rules";
import { fill, panName } from "./text";
import type { Labels, Pan, Spec } from "./types";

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
  readonly w: number;
}

/** Every stake of the level (questions and raking rounds). */
export const flagsOf = ({ rounds }: Spec): Pan[] =>
  uniqWith(
    flatMap(rounds, (round) => (round.kind === "ask" ? compact([round.flag]) : (round.flags ?? []))),
    samePan
  );

export function flagSign(spec: Spec, labels: Labels, fieldFrame: FieldFrame, measure: Measure, size: number, pan: Pan): FlagSign | null {
  const { rows, cols } = fieldFrame;
  if (inWindow(rows, cols, pan)) return null;
  const edges = edgesOf(fieldFrame);
  const [n, m] = pan;
  const isRight = m >= cols;
  const isBelow = n >= rows;
  const isFurther = m > cols || n > rows;
  const template = match(isRight)
    .when(() => isRight && isBelow, () => labels.flagCorner)
    .when(() => isRight, () => labels.flagRight)
    .otherwise(() => labels.flagDown);
  const text = isFurther ? fill(template, { pan: panName(spec, labels, pan) }) : "";
  const width = text ? measure(text, size) : 0;
  const strip = (1 - PAN + GHOST) / 2;
  const x = isRight ? edges.right + strip : fieldFrame.x(m);
  const z = isBelow ? edges.bottom + strip : fieldFrame.z(n);
  return { pan, text, x, y: 0.75, z, w: width };
}

export const flagSigns = (spec: Spec, labels: Labels, fieldFrame: FieldFrame, measure: Measure, size: number) =>
  compact(map(flagsOf(spec), (pan) => flagSign(spec, labels, fieldFrame, measure, size, pan)));
