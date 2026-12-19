import { chunk, flatMap, fromPairs, map, max, sum } from "lodash-es";
import { screenOf, SY, SZ } from "./frame";
import { HUT, SIZE, signLines, stackY } from "./layout";
import type { Stations } from "./rules";
import { fill } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Parts of an arrangement: the grid of stations behind the walkway and the
 * walkway's ends (jetty, Ondofolo's house, serving pots). Signs stand
 * above the roofs, or hang on the hut walls so the rows can stand closer;
 * on small canvases kitchen stations may show their names only (their
 * notes still tell what they take and give). Points are screen offsets of what must stay
 * in view.
 */

export type Measure = (text: string, size: number) => number;
export interface Spot {
  readonly x: number;
  readonly z: number;
}
export interface Pt {
  readonly sx: number;
  readonly sy: number;
}

const ROOF = 1.05;
/** Where a compact sign starts on the hut wall, and how far in front of the hut centre it hangs. */
export const WALL_SIGN = { y: 0.2, dz: 0.45 };

export type SignMode = "roof" | "wall" | "name";

export function stationGrid(spec: Spec, stations: Stations, labels: Labels, measure: Measure, k: number, cols: number, sign: SignMode, isTall: boolean) {
  const isCompact = sign !== "roof";
  const widest = (texts: string[], size: number) => (max(map(texts, (text) => measure(text, size))) ?? 0) * k;
  const lines = (id: string) => (sign === "name" ? [] : signLines(labels, stations[id]));
  const heights = (id: string) => [SIZE.name * k, ...map(lines(id), () => SIZE.line * k)];
  const signW = max(map(spec.stations, ({ name, id }) => Math.max(widest([name], SIZE.name), widest(lines(id), SIZE.line)))) ?? 1;
  const signH = max(map(spec.stations, ({ id }) => sum(heights(id)) + 0.05 * (heights(id).length - 1))) ?? 0.4;
  const dx = Math.max(HUT.deck + 0.15, signW + 0.2);
  const rows = chunk(map(spec.stations, "id"), Math.max(1, cols));
  const front = isTall ? -0.9 : -1.35;
  const above = isCompact ? Math.max(SY * ROOF, SY * WALL_SIGN.y + signH) + 0.06 : SY * HUT.signY + signH + 0.1;
  const pitch = 0.62 + above / SZ;
  const shift = (r: number, length: number) => (!isTall && r % 2 === 1 && length === rows[0].length ? dx / 2 : 0);
  const spots: Record<string, Spot> = fromPairs(
    flatMap(rows, (row, r) => map(row, (id, index): [string, Spot] => [id, { x: (index - (row.length - 1) / 2) * dx + shift(r, row.length), z: front - r * pitch }]))
  );
  const signY = fromPairs(map(spec.stations, ({ id }) => [id, stackY(isCompact ? WALL_SIGN.y : HUT.signY, heights(id), 0.05, SY)]));
  const halfW = Math.max(HUT.deck, signW) / 2;
  const pts: Pt[] = flatMap(spec.stations, ({ id }) => {
    const spot = spots[id];
    const sign = screenOf(0, signY[id][0], spot.z + (isCompact ? WALL_SIGN.dz : 0)).sy + heights(id)[0] / 2;
    const top = Math.max(sign, screenOf(0, ROOF, spot.z).sy);
    return [{ sx: spot.x - halfW, sy: top }, { sx: spot.x + halfW, sy: screenOf(0, -0.1, spot.z + 0.62).sy }];
  });
  const xs = map(spots, "x");
  return { spots, signY, signDz: isCompact ? WALL_SIGN.dz : 0, dx, pts, x0: (Math.min(...xs) || 0) - halfW, x1: (Math.max(...xs) || 0) + halfW };
}

/** Jetty, house and pots. Wide: the jetty left, the pots (in a column, names right) or house right. Tall: the pots in a row in front, names below. */
export function walkwayEnds(spec: Spec, labels: Labels, measure: Measure, k: number, isCurrentlyTall: boolean, x0: number, x1: number) {
  const pots = spec.pots ?? [];
  const potW = (max(map(pots, (pot) => measure(fill(labels.potCount, { p: pot, n: 4 }), SIZE.item))) ?? 0) * k;
  const xL = x0 - 0.2;
  const xR = x1 + 0.2;
  const jetty = { x: isCurrentlyTall ? xL - 0.2 : xL - 0.75, z: 0.15 };
  const house = { x: isCurrentlyTall ? xR + 0.5 : xR + 1.0, z: -0.2 };
  const potDx = Math.max(1.1, potW + 0.15);
  const potDz = Math.max(1.0, (SIZE.item * k + 0.18) / SZ);
  const potSpots: Record<string, Spot> = fromPairs(
    map(pots, (pot, index) => [pot, isCurrentlyTall ? { x: (index - (pots.length - 1) / 2) * potDx, z: 1.0 } : { x: xR + 0.7, z: (index - (pots.length - 1) / 2) * potDz }])
  );
  const potLabel = isCurrentlyTall ? { dx: 0, dz: 0.5, y: 0 } : { dx: 0.4 + potW / 2, dz: 0, y: 0.25 };
  const houseW = Math.max(1.6, measure(labels.houseSign, SIZE.house) * k);
  const potPts: Pt[] = flatMap(pots, (pot) => {
    const potSpot = potSpots[pot];
    const label = screenOf(0, potLabel.y, potSpot.z + potLabel.dz);
    return [
      { sx: potSpot.x - 0.45, sy: screenOf(0, 0.6, potSpot.z).sy },
      { sx: potSpot.x + potLabel.dx + potW / 2, sy: label.sy - (SIZE.item * k) / 2 },
      { sx: potSpot.x - potW / 2, sy: label.sy - (SIZE.item * k) / 2 },
    ];
  });
  const housePts: Pt[] = pots.length
    ? []
    : [{ sx: house.x + houseW / 2, sy: screenOf(0, 2.2, house.z).sy + SIZE.house * k }, { sx: house.x + 0.8, sy: screenOf(0, 0, house.z + 0.8).sy }];
  const wideEnds: Pt[] = isCurrentlyTall ? housePts : [{ sx: jetty.x - 0.65, sy: screenOf(0, 0, jetty.z + 0.65).sy }, ...housePts];
  return { jetty, house, potSpots, potLabel, potW, spine: { x0: isCurrentlyTall ? xL : jetty.x, x1: isCurrentlyTall || pots.length ? xR : house.x }, pts: [...potPts, ...wideEnds] };
}
