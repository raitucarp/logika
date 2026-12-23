import { flatMap, includes, map, split } from "lodash-es";
import { BoxGeometry } from "three";
import { DALUANG_COLORS } from "@/components/daluang/palette";
import { paintOf, partOf, type GoodModel, type Piece, type Triple } from "./good-geometry";

type Segment = "a" | "b" | "c" | "d" | "e" | "f" | "g";

/** Which strokes light for each digit, as on a seven-segment sign. */
const STROKES: Readonly<Record<string, string>> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abdeg",
  "3": "abcdg",
  "4": "bcfg",
  "5": "acdfg",
  "6": "acdefg",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
  "-": "g",
};

const WIDTH = 0.26;
const HEIGHT = 0.48;
const STROKE = 0.065;
const ACROSS = new BoxGeometry(WIDTH, 0.04, STROKE);
const DOWN = new BoxGeometry(STROKE, 0.04, HEIGHT / 2);
/** Where each stroke lies within a digit: x to the right, z down the digit. */
const SEGMENT_PLACES: Readonly<Record<Segment, Piece>> = {
  a: { geometry: ACROSS, at: [0, 0, -HEIGHT / 2] },
  g: { geometry: ACROSS, at: [0, 0, 0] },
  d: { geometry: ACROSS, at: [0, 0, HEIGHT / 2] },
  f: { geometry: DOWN, at: [-WIDTH / 2, 0, -HEIGHT / 4] },
  b: { geometry: DOWN, at: [WIDTH / 2, 0, -HEIGHT / 4] },
  e: { geometry: DOWN, at: [-WIDTH / 2, 0, HEIGHT / 4] },
  c: { geometry: DOWN, at: [WIDTH / 2, 0, HEIGHT / 4] },
};
const SEGMENTS: readonly Segment[] = ["a", "b", "c", "d", "e", "f", "g"];
const DIGIT_STEP = 0.38;
/** Turned so the digits read left to right across the screen in the isometric view. */
const FACING = Math.PI / 4;
const TILE_TOP = 0.12;

/**
 * A number tile: a square of paper with the number written on it in ink strokes, turned to face the camera's way.
 * Nothing but boxes, so it needs no font and no new paint.
 */
export function numeralTile(numeral: string): GoodModel {
  const digits = split(numeral, "");
  const start = (-(digits.length - 1) * DIGIT_STEP) / 2;
  const spin = (x: number, z: number): Triple => [
    x * Math.cos(FACING) + z * Math.sin(FACING),
    TILE_TOP + 0.02,
    -x * Math.sin(FACING) + z * Math.cos(FACING),
  ];
  const strokesOf = (digit: string, index: number): Piece[] => {
    const isLit = (segment: Segment) => includes(STROKES[digit] ?? "", segment);
    const strokeOf = (segment: Segment): Piece => {
      const { geometry, at = [0, 0, 0] } = SEGMENT_PLACES[segment];
      return { geometry, at: spin(start + index * DIGIT_STEP + at[0], at[2]), turn: [0, FACING, 0] };
    };
    return map(SEGMENTS.filter(isLit), strokeOf);
  };
  const tileSize = 0.5 + digits.length * 0.22;
  const tile: Piece = {
    geometry: new BoxGeometry(tileSize, TILE_TOP, 0.82),
    at: [0, TILE_TOP / 2, 0],
    turn: [0, FACING, 0],
  };
  return {
    parts: [
      partOf(paintOf(DALUANG_COLORS.paper), [tile]),
      partOf(paintOf(DALUANG_COLORS.ink), flatMap(digits, strokesOf)),
    ],
  };
}
