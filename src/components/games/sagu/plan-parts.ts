import { chunk, flatMap, fromPairs, map, max, sum } from "lodash-es";
import { screenOf, screenY, size } from "./frame";
import { HUT, SIZE, signLines, stackY } from "./layout";
import type { Stations } from "./stations";
import type { Labels, Specification, StationSpecification } from "./types";
import type { Measure, Point, Spot } from "./plan-measures";

const ROOF = 1.05;
/** Where a compact sign starts on the hut wall, and how far in front of the hut centre it hangs. */
export const WALL_SIGN = { y: 0.2, deltaZ: 0.45 };

export type SignMode = "roof" | "wall" | "name";

export function stationGrid(
  specification: Specification,
  stations: Stations,
  labels: Labels,
  measure: Measure,
  textScale: number,
  columns: number,
  sign: SignMode,
  isTall: boolean
) {
  const isCompact = sign !== "roof";
  const widest = (texts: string[], size: number) => {
    const measureText = (text: string) => measure(text, size);
    return (max(map(texts, measureText)) ?? 0) * textScale;
  };
  const lines = (id: string) => (sign === "name" ? [] : signLines(labels, stations[id]));
  const heights = (id: string) => {
    const measureLineHeight = () => SIZE.line * textScale;
    return [SIZE.name * textScale, ...map(lines(id), measureLineHeight)];
  };
  const measureSignWidth = ({ name, id }: StationSpecification) =>
    Math.max(widest([name], SIZE.name), widest(lines(id), SIZE.line));
  const signWidth = max(map(specification.stations, measureSignWidth)) ?? 1;
  const measureSignHeight = ({ id }: StationSpecification) => sum(heights(id)) + 0.05 * (heights(id).length - 1);
  const signHeight = max(map(specification.stations, measureSignHeight)) ?? 0.4;
  const deltaX = Math.max(HUT.deck + 0.15, signWidth + 0.2);
  const rows = chunk(map(specification.stations, "id"), Math.max(1, columns));
  const front = isTall ? -0.9 : -1.35;
  const above = isCompact
    ? Math.max(screenY * ROOF, screenY * WALL_SIGN.y + signHeight) + 0.06
    : screenY * HUT.signY + signHeight + 0.1;
  const pitch = 0.62 + above / size;
  const shift = (rowIndex: number, length: number) =>
    !isTall && rowIndex % 2 === 1 && length === rows[0].length ? deltaX / 2 : 0;
  const createSpot = (row: string[], otherIndex: number) => {
    const createStationSpot = (id: string, index: number): [string, Spot] => [
      id,
      { x: (index - (row.length - 1) / 2) * deltaX + shift(otherIndex, row.length), z: front - otherIndex * pitch },
    ];
    return map(row, createStationSpot);
  };
  const spots: Record<string, Spot> = fromPairs(flatMap(rows, createSpot));
  const stackSignLines = ({ id }: StationSpecification): [string, number[]] => [
    id,
    stackY(isCompact ? WALL_SIGN.y : HUT.signY, heights(id), 0.05, screenY),
  ];
  const signY = fromPairs(map(specification.stations, stackSignLines));
  const halfWidth = Math.max(HUT.deck, signWidth) / 2;
  const createPoint = ({ id }: StationSpecification) => {
    const spot = spots[id];
    const sign = screenOf(0, signY[id][0], spot.z + (isCompact ? WALL_SIGN.deltaZ : 0)).screenY + heights(id)[0] / 2;
    const top = Math.max(sign, screenOf(0, ROOF, spot.z).screenY);
    return [
      { screenX: spot.x - halfWidth, screenY: top },
      { screenX: spot.x + halfWidth, screenY: screenOf(0, -0.1, spot.z + 0.62).screenY },
    ];
  };
  const points: Point[] = flatMap(specification.stations, createPoint);
  const xValues = map(spots, "x");
  return {
    spots,
    signY,
    signDeltaZ: isCompact ? WALL_SIGN.deltaZ : 0,
    deltaX,
    points,
    x0: (Math.min(...xValues) || 0) - halfWidth,
    x1: (Math.max(...xValues) || 0) + halfWidth,
  };
}
