import { clamp, join, map, padStart, round } from "lodash-es";
import { simplest, type RatPair } from "./rat-math";

/** Tea from pale (much water) through amber to deep red-brown (many leaves), as RGB stops. */
const STOPS: [number, number, number][] = [
  [246, 226, 160],
  [214, 140, 52],
  [120, 46, 16],
];

const mix = (x: number, y: number, t: number) => round(x + (y - x) * t);

/** Colour of a positive blend: the ratio a/b on a log scale (1/4 palest, 1 amber, 4 deepest) picks a point between the stops. */
export function teaRgb(p: RatPair): [number, number, number] {
  const s = simplest(p);
  const t = s.a <= 0 ? 0 : clamp((Math.log2(s.a / s.b) + 2) / 4, 0, 1);
  const [lo, hi, u] = t < 0.5 ? [STOPS[0], STOPS[1], t * 2] : [STOPS[1], STOPS[2], (t - 0.5) * 2];
  return [mix(lo[0], hi[0], u), mix(lo[1], hi[1], u), mix(lo[2], hi[2], u)];
}

/** The same colour as `#rrggbb`. */
export const teaHex = (p: RatPair) => `#${join(map(teaRgb(p), (c) => padStart(c.toString(16), 2, "0")), "")}`;

/** The same colour as a number for three.js. */
export const teaNum = (p: RatPair) => {
  const [r, g, b] = teaRgb(p);
  return (r << 16) | (g << 8) | b;
};

/** Only blends with leaves and water both positive can be poured; other classes get no colour. */
export const pourable = (p: RatPair) => {
  const s = simplest(p);
  return s.a > 0;
};
