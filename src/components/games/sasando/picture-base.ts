import { ceil, find, floor, map, range } from "lodash-es";
import { parse, q, toNum, type Q } from "./rat";
import type { SessionState } from "./state";
import { fill, num, styleOf } from "./text";
import type { Fmt, Labels, Step } from "./types";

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
  readonly values: (Q | null)[];
}

export interface HLine {
  readonly value: number;
  readonly tone: Tone;
  readonly text: string;
}

export interface Picture {
  readonly lo: number;
  readonly hi: number;
  readonly ruler: { readonly value: number; readonly text: string }[];
  readonly tracks: Track[];
  readonly rowTop: string[];
  readonly rowBottom: string[];
  /** Strings heard so far (the rest wait, dimmed). */
  readonly heard: number;
  readonly gate: number | null;
  /** The ε band from a string position (fractional) to the end of the frame. */
  readonly band: { readonly from: number; readonly lo: number; readonly hi: number; readonly isBad: boolean } | null;
  /** Draw the beat between the first two tracks (their difference). */
  readonly isBeating: boolean;
  readonly lines: HLine[];
  readonly slab: { readonly hi: number; readonly text: string } | null;
  readonly lit: number[];
  readonly litTone: "good" | "bad";
  readonly legend: string[];
}

export const blank = ({ turns }: Step, lo: number, hi: number): Picture => ({
  lo, hi, ruler: [], tracks: [], rowTop: [], rowBottom: [], heard: turns, gate: null, band: null,
  isBeating: false, lines: [], slab: null, lit: [], litTone: "good", legend: [],
});

export const win = (step: Step) => map(step.window, (s) => toNum(parse(s)));

export const texts = (labels: Labels, step: Step, vals: (Q | null)[]) => map(vals, (rational) => (rational ? num(labels, rational, styleOf(step)) : ""));

/** Tick spacings tried from coarse to fine; the first giving at least four ticks wins. */
const STEPS: Record<Fmt, Q[]> = {
  frac: map(range(0, 9), (index) => q(1, 2 ** index)),
  dec: range(0, 7).flatMap((index) => [q(1, 10 ** index), q(1, 2 * 10 ** index), q(1, 5 * 10 ** index)]),
};

/** Ruler marks for the window, written exactly. */
export function ruler(labels: Labels, lo: number, hi: number, style: Fmt) {
  const count = ({ d, n }: Q) => floor((hi * Number(d)) / Number(n)) - ceil((lo * Number(d)) / Number(n)) + 1;
  const step = find(STEPS[style], (rational) => count(rational) >= 4) ?? STEPS[style][STEPS[style].length - 1];
  const k0 = ceil((lo * Number(step.d)) / Number(step.n) - 1e-9);
  const k1 = floor((hi * Number(step.d)) / Number(step.n) + 1e-9);
  // More than six marks: every other one keeps its label, so labels never crowd.
  const isThin = k1 - k0 + 1 > 6;
  return map(range(k0, k1 + 1), (index) => {
    const rational = q(BigInt(index) * step.n, step.d);
    return { value: toNum(rational), text: isThin && index % 2 !== 0 ? "" : num(labels, rational, style) };
  });
}

/** "turn n: values" for the string under the pointer. */
export function hoverLine(labels: Labels, step: Step, state: SessionState, tracks: Track[]) {
  const { legendHover, listSep } = labels;
  const turn = state.hover?.turn;
  if (turn === undefined) return null;
  const vals = map(tracks, ({ values }) => values[turn]).filter((rational): rational is Q => !!rational);
  return vals.length ? fill(legendHover, { n: turn, v: map(vals, (rational) => num(labels, rational, styleOf(step))).join(listSep) }) : null;
}
