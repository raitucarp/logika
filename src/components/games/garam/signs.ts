import { compact, flatMap, map, uniqWith } from "lodash-es";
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
  pan: Pan;
  text: string;
  x: number;
  y: number;
  z: number;
  w: number;
}

/** Every stake of the level (questions and raking rounds). */
export const flagsOf = (spec: Spec): Pan[] =>
  uniqWith(
    flatMap(spec.rounds, (r) => (r.kind === "ask" ? compact([r.flag]) : (r.flags ?? []))),
    samePan
  );

export function flagSign(spec: Spec, labels: Labels, f: FieldFrame, measure: Measure, size: number, pan: Pan): FlagSign | null {
  if (inWindow(f.rows, f.cols, pan)) return null;
  const e = edgesOf(f);
  const [n, m] = pan;
  const right = m >= f.cols;
  const below = n >= f.rows;
  const further = m > f.cols || n > f.rows;
  const template = right && below ? labels.flagCorner : right ? labels.flagRight : labels.flagDown;
  const text = further ? fill(template, { pan: panName(spec, labels, pan) }) : "";
  const w = text ? measure(text, size) : 0;
  const strip = (1 - PAN + GHOST) / 2;
  const x = right ? e.right + strip : f.x(m);
  const z = below ? e.bottom + strip : f.z(n);
  return { pan, text, x, y: 0.75, z, w };
}

export const flagSigns = (spec: Spec, labels: Labels, f: FieldFrame, measure: Measure, size: number) =>
  compact(map(flagsOf(spec), (p) => flagSign(spec, labels, f, measure, size, p)));
