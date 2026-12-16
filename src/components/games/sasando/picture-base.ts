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
  shape: Shape;
  tone: Tone;
  values: (Q | null)[];
}

export interface HLine {
  value: number;
  tone: Tone;
  text: string;
}

export interface Picture {
  lo: number;
  hi: number;
  ruler: { value: number; text: string }[];
  tracks: Track[];
  rowTop: string[];
  rowBottom: string[];
  /** Strings heard so far (the rest wait, dimmed). */
  heard: number;
  gate: number | null;
  /** The ε band from a string position (fractional) to the end of the frame. */
  band: { from: number; lo: number; hi: number; bad: boolean } | null;
  /** Draw the beat between the first two tracks (their difference). */
  beats: boolean;
  lines: HLine[];
  slab: { hi: number; text: string } | null;
  lit: number[];
  litTone: "good" | "bad";
  legend: string[];
}

export const blank = (step: Step, lo: number, hi: number): Picture => ({
  lo, hi, ruler: [], tracks: [], rowTop: [], rowBottom: [], heard: step.turns, gate: null, band: null,
  beats: false, lines: [], slab: null, lit: [], litTone: "good", legend: [],
});

export const win = (step: Step) => map(step.window, (s) => toNum(parse(s))) as [number, number];

export const texts = (labels: Labels, step: Step, vals: (Q | null)[]) => map(vals, (v) => (v ? num(labels, v, styleOf(step)) : ""));

/** Tick spacings tried from coarse to fine; the first giving at least four ticks wins. */
const STEPS: Record<Fmt, Q[]> = {
  frac: map(range(0, 9), (k) => q(1, 2 ** k)),
  dec: range(0, 7).flatMap((k) => [q(1, 10 ** k), q(1, 2 * 10 ** k), q(1, 5 * 10 ** k)]),
};

/** Ruler marks for the window, written exactly. */
export function ruler(labels: Labels, lo: number, hi: number, style: Fmt) {
  const count = (s: Q) => floor((hi * Number(s.d)) / Number(s.n)) - ceil((lo * Number(s.d)) / Number(s.n)) + 1;
  const step = find(STEPS[style], (s) => count(s) >= 4) ?? STEPS[style][STEPS[style].length - 1];
  const k0 = ceil((lo * Number(step.d)) / Number(step.n) - 1e-9);
  const k1 = floor((hi * Number(step.d)) / Number(step.n) + 1e-9);
  // More than six marks: every other one keeps its label, so labels never crowd.
  const thin = k1 - k0 + 1 > 6;
  return map(range(k0, k1 + 1), (k) => {
    const v = q(BigInt(k) * step.n, step.d);
    return { value: toNum(v), text: thin && k % 2 !== 0 ? "" : num(labels, v, style) };
  });
}

/** "turn n: values" for the string under the pointer. */
export function hoverLine(labels: Labels, step: Step, st: SessionState, tracks: Track[]) {
  const n = st.hover?.turn;
  if (n === undefined) return null;
  const vals = map(tracks, (t) => t.values[n]).filter((v): v is Q => !!v);
  return vals.length ? fill(labels.legendHover, { n, v: map(vals, (v) => num(labels, v, styleOf(step))).join(labels.listSep) }) : null;
}
