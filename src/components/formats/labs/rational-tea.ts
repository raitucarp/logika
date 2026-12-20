import { clamp, join, map, padStart, round } from "lodash-es";
import { simplest, type RationalPair } from "./rational-math";

/** Tea from pale (much water) through amber to deep red-brown (many leaves), as RGB stops. */
const STOPS: [number, number, number][] = [
  [246, 226, 160],
  [214, 140, 52],
  [120, 46, 16],
];

const mix = (x: number, y: number, progress: number) => round(x + (y - x) * progress);

/** Colour of a positive blend: the ratio a/b on a log scale (1/4 palest, 1 amber, 4 deepest) picks a point between the stops. */
export function teaRgb(pair: RationalPair): [number, number, number] {
  const simplestPair = simplest(pair);
  const progress =
    simplestPair.numerator <= 0
      ? 0
      : clamp((Math.log2(simplestPair.numerator / simplestPair.denominator) + 2) / 4, 0, 1);
  const [low, high, segmentProgress] =
    progress < 0.5 ? [STOPS[0], STOPS[1], progress * 2] : [STOPS[1], STOPS[2], (progress - 0.5) * 2];
  return [
    mix(low[0], high[0], segmentProgress),
    mix(low[1], high[1], segmentProgress),
    mix(low[2], high[2], segmentProgress),
  ];
}

const toHexadecimalChannel = (channel: number) => padStart(channel.toString(16), 2, "0");

/** The same colour as `#rrggbb`. */
export const teaHex = (pair: RationalPair) => `#${join(map(teaRgb(pair), toHexadecimalChannel), "")}`;

/** The same colour as a number for three.js. */
export const teaNumber = (pair: RationalPair) => {
  const [red, green, blue] = teaRgb(pair);
  return (red << 16) | (green << 8) | blue;
};

/** Only blends with leaves and water both positive can be poured; other classes get no colour. */
export const pourable = (pair: RationalPair) => {
  const simplestPair = simplest(pair);
  return simplestPair.numerator > 0;
};
