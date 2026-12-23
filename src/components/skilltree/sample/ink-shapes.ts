/**
 * Shapes drawn as if by hand, computed once when the page is built: a brush stroke that swells and tapers along its
 * way, and the slightly uneven outline of a carved stamp. Each takes a seed, so the same link or chapter always gets
 * the same wobble.
 */
import { flatMap, join, map, range, reduce, reverse, take } from "lodash-es";

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface BrushWidths {
  /** Width where the brush lands. */
  readonly start: number;
  /** Width where it lifts off. */
  readonly end: number;
}

const SAMPLES_PER_SEGMENT = 14;
const WOBBLE = 0.7;
const OUTLINE_STEPS = 40;

/** A repeatable number from 0 to 1 for a seed and a step. */
const noiseAt = (seed: number, step: number) => {
  const wave = Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453;
  return wave - Math.floor(wave);
};

const addCharacter = (hash: number, character: string) => (hash * 31 + character.charCodeAt(0)) % 100_003;
/** A seed number from any id. */
export const seedOf = (text: string) => reduce([...text], addCharacter, 7);

const roundTenth = (value: number) => Math.round(value * 10) / 10;
const pointText = ({ x, y }: Point) => `${roundTenth(x)} ${roundTenth(y)}`;

/** A point along an upward cubic between two points: it leaves and arrives vertically, as a branch does. */
const pointOnBranch = (from: Point, to: Point, along: number): Point => {
  const pull = Math.abs(from.y - to.y) * 0.55;
  const rest = 1 - along;
  const bend = 3 * rest * along;
  const x = rest ** 3 * from.x + bend * rest * from.x + bend * along * to.x + along ** 3 * to.x;
  const y = rest ** 3 * from.y + bend * rest * (from.y - pull) + bend * along * (to.y + pull) + along ** 3 * to.y;
  return { x, y };
};

const centreLineOf = (stations: readonly Point[]): readonly Point[] => {
  const segmentPoints = (from: Point, index: number) => {
    const to = stations[index + 1];
    const pointAt = (step: number) => pointOnBranch(from, to, step / SAMPLES_PER_SEGMENT);
    return map(range(index === 0 ? 0 : 1, SAMPLES_PER_SEGMENT + 1), pointAt);
  };
  return flatMap(take(stations, stations.length - 1), segmentPoints);
};

/** The brush presses hardest a little after it lands and lifts to a point at the end. */
const pressureAt = (along: number) => (0.72 + 0.28 * Math.sin(Math.PI * along)) * Math.min(1, (1 - along) / 0.14 + 0.2);

/** A filled outline around any centre line, wide where the brush lands and thin where it lifts. */
export const brushAlong = (line: readonly Point[], widths: BrushWidths, seed: number): string => {
  const last = line.length - 1;
  const edgePoint = (side: number) => (point: Point, index: number) => {
    const before = line[Math.max(0, index - 1)];
    const after = line[Math.min(last, index + 1)];
    const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    const along = index / last;
    const half = ((widths.start + (widths.end - widths.start) * along) * pressureAt(along)) / 2;
    const tremble = (noiseAt(seed, index) - 0.5) * WOBBLE;
    const offset = side * half + tremble;
    return {
      x: point.x - ((after.y - before.y) / length) * offset,
      y: point.y + ((after.x - before.x) / length) * offset,
    };
  };
  const leftEdge = map(line, edgePoint(1));
  const rightEdge = reverse(map(line, edgePoint(-1)));
  return `M${join(map([...leftEdge, ...rightEdge], pointText), "L")}Z`;
};

/** A brush stroke through the given stations, leaving and arriving upright: links become strokes rather than wires. */
export const brushStroke = (stations: readonly Point[], widths: BrushWidths, seed: number): string =>
  brushAlong(centreLineOf(stations), widths, seed);

/** Part of a circle, in degrees clockwise from the top: the ring a brush draws round a cluster in one breath. */
export interface ArcSpan {
  readonly from: number;
  readonly sweep: number;
}

/** Points along an arc around a centre. */
export const arcLine = ({ x, y }: Point, radius: number, { from, sweep }: ArcSpan): readonly Point[] => {
  const pointAt = (step: number): Point => {
    const angle = ((from + (sweep * step) / OUTLINE_STEPS - 90) * Math.PI) / 180;
    return { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius };
  };
  return map(range(OUTLINE_STEPS + 1), pointAt);
};

/** Points along a curve from one point to another, pulled towards a third, as a branch leans out of its trunk. */
export const bendLine = (from: Point, pull: Point, to: Point): readonly Point[] => {
  const pointAt = (step: number): Point => {
    const along = step / OUTLINE_STEPS;
    const rest = 1 - along;
    const x = rest * rest * from.x + 2 * rest * along * pull.x + along * along * to.x;
    const y = rest * rest * from.y + 2 * rest * along * pull.y + along * along * to.y;
    return { x, y };
  };
  return map(range(OUTLINE_STEPS + 1), pointAt);
};

export interface StampCut {
  /** 2 is a circle; larger numbers square the stamp off. */
  readonly squareness: number;
  /** How far the carved edge strays, in percent of the stamp. */
  readonly roughness: number;
}

/** The outline of a carved stamp in a 100 × 100 box, uneven along its edge like a hand-cut seal. */
export const stampOutline = (seed: number, { squareness, roughness }: StampCut): string => {
  const outlinePoint = (step: number): Point => {
    const angle = (step / OUTLINE_STEPS) * Math.PI * 2;
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    const reach = (Math.abs(cosine) ** squareness + Math.abs(sine) ** squareness) ** (-1 / squareness);
    const radius = 46 * reach - noiseAt(seed, step) * roughness;
    return { x: 50 + cosine * radius, y: 50 + sine * radius };
  };
  return `M${join(map(map(range(OUTLINE_STEPS), outlinePoint), pointText), "L")}Z`;
};
