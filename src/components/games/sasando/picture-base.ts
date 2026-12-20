import { ceil, find, floor, map, range } from "lodash-es";
import { parse, rationalOf, toNumber, type Rational } from "./rational";
import type { SessionState } from "./state";
import { fill, number, styleOf } from "./text";
import type { Format, Labels, Step } from "./types";

/**
 * What the tuning frame shows, as plain data: the pitch window and its
 * ruler, the tracks of beads (one pitch per turn), the label rows above and
 * below the strings, the gate and its ε band, horizontal lines (targets,
 * tones), and the note board. The scene only draws it.
 */

export type Shape = "ball" | "gem" | "box" | "down" | "up";
export type Tone = "soga" | "nila" | "gold" | "sage" | "ink";

export interface Track {
  readonly shape: Shape;
  readonly tone: Tone;
  readonly values: (Rational | null)[];
}

export interface HeightLine {
  readonly value: number;
  readonly tone: Tone;
  readonly text: string;
}

export interface Picture {
  readonly low: number;
  readonly high: number;
  readonly ruler: { readonly value: number; readonly text: string }[];
  readonly tracks: Track[];
  readonly rowTop: string[];
  readonly rowBottom: string[];
  /** Strings heard so far (the rest wait, dimmed). */
  readonly heard: number;
  readonly gate: number | null;
  /** The ε band from a string position (fractional) to the end of the frame. */
  readonly band: { readonly from: number; readonly low: number; readonly high: number; readonly isBad: boolean } | null;
  /** Draw the beat between the first two tracks (their difference). */
  readonly isBeating: boolean;
  readonly lines: HeightLine[];
  readonly slab: { readonly high: number; readonly text: string } | null;
  readonly lit: number[];
  readonly litTone: "good" | "bad";
  readonly legend: string[];
}

export const blank = ({ turns }: Step, low: number, high: number): Picture => ({
  low,
  high,
  ruler: [],
  tracks: [],
  rowTop: [],
  rowBottom: [],
  heard: turns,
  gate: null,
  band: null,
  isBeating: false,
  lines: [],
  slab: null,
  lit: [],
  litTone: "good",
  legend: [],
});

const readWindowBound = (bound: string) => toNumber(parse(bound));

export const win = (step: Step) => map(step.window, readWindowBound);

export const texts = (labels: Labels, step: Step, values: (Rational | null)[]) => {
  const createText = (rational: Rational | null) => (rational ? number(labels, rational, styleOf(step)) : "");
  return map(values, createText);
};

const readRational = (index: number) => rationalOf(1, 2 ** index);
const listDecimalSteps = (index: number) => [
  rationalOf(1, 10 ** index),
  rationalOf(1, 2 * 10 ** index),
  rationalOf(1, 5 * 10 ** index),
];

/** Tick spacings tried from coarse to fine; the first giving at least four ticks wins. */
const STEPS: Record<Format, Rational[]> = {
  frac: map(range(0, 9), readRational),
  dec: range(0, 7).flatMap(listDecimalSteps),
};

/** Ruler marks for the window, written exactly. */
export function ruler(labels: Labels, low: number, high: number, style: Format) {
  const count = ({ denominator, numerator }: Rational) =>
    floor((high * Number(denominator)) / Number(numerator)) - ceil((low * Number(denominator)) / Number(numerator)) + 1;
  const isCountAboveFour = (rational: Rational) => count(rational) >= 4;
  const step = find(STEPS[style], isCountAboveFour) ?? STEPS[style][STEPS[style].length - 1];
  const firstMark = ceil((low * Number(step.denominator)) / Number(step.numerator) - 1e-9);
  const lastMark = floor((high * Number(step.denominator)) / Number(step.numerator) + 1e-9);
  // More than six marks: every other one keeps its label, so labels never crowd.
  const isThin = lastMark - firstMark + 1 > 6;
  const createRulerMark = (index: number) => {
    const rational = rationalOf(BigInt(index) * step.numerator, step.denominator);
    return { value: toNumber(rational), text: isThin && index % 2 !== 0 ? "" : number(labels, rational, style) };
  };
  return map(range(firstMark, lastMark + 1), createRulerMark);
}

/** "turn n: values" for the string under the pointer. */
export function hoverLine(labels: Labels, step: Step, state: SessionState, tracks: Track[]) {
  const { legendHover, listSeparator } = labels;
  const turn = state.hover?.turn;
  if (turn === undefined) return null;
  const createValue = ({ values }: Track) => values[turn];
  const hasRational = (rational: Rational | null): rational is Rational => !!rational;
  const values = map(tracks, createValue).filter(hasRational);
  const writeHeardValue = (rational: Rational) => number(labels, rational, styleOf(step));
  return values.length ? fill(legendHover, { n: turn, v: map(values, writeHeardValue).join(listSeparator) }) : null;
}
