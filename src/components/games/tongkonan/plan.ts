import { flatMap, map, max, min, reduce } from "lodash-es";
import type { ScreenBox } from "./frame";
import { BEAM_Y, Dimensions, FLOOR, PEG_TOP, screenY, size, SIZE, yAt, zAt } from "./plan-sizes";

interface CreateSpotInput {
  x: number;
  row: number;
}

/** Plaques of one set laid in rows no wider than `room`: centre x of each and its row. */
export function wrap(widths: number[], room: number, gap: number) {
  const appendPlaqueToRows = (accumulator: number[][], width: number) => {
    const last = accumulator[accumulator.length - 1];
    const accumulateRowWidth = (total: number, index: number) => total + widths[index] + gap;
    const used = last ? last.reduce(accumulateRowWidth, 0) : Infinity;
    return last && used + width <= room
      ? [...accumulator.slice(0, -1), [...last, accumulator.flat().length]]
      : [...accumulator, [accumulator.flat().length]];
  };
  const rows = reduce(widths, appendPlaqueToRows, []);
  const placePlaqueRow = (row: number[], otherIndex: number) => {
    const accumulateTotalWidth = (total: number, index: number) => total + widths[index];
    const total = row.reduce(accumulateTotalWidth, 0) + gap * (row.length - 1);
    const placePlaque = (index: number, position: number) => {
      const accumulateOffset = (total: number, earlierIndex: number) => total + widths[earlierIndex] + gap;
      return {
        x: -total / 2 + row.slice(0, position).reduce(accumulateOffset, 0) + widths[index] / 2,
        row: otherIndex,
      };
    };
    return map(row, placePlaque);
  };
  return flatMap(rows, placePlaqueRow);
}

/** The plaque rows under the pieces: where each plaque of a set stands, and the lowest screen point. */
function plaqueBand(sets: number[][], textScale: number, room: number, top: number) {
  const height = SIZE.plaque * textScale + 0.3;
  const widths = (setWidths: number[]) => {
    const createWidth = (width: number) => width * textScale + 0.4;
    return map(setWidths, createWidth);
  };
  const countPlaqueRows = (set: number[]) => (max(map(wrap(widths(set), room, 0.25), "row")) ?? -1) + 1;
  const rows = max(map(sets, countPlaqueRows)) ?? 0;
  const first = top - 0.3 - height / 2;
  const spots = (setWidths: number[]) => {
    const createSpot = ({ x, row }: CreateSpotInput) => ({ x, z: zAt(0.34, first - row * (height + 0.2)) });
    return map(wrap(widths(setWidths), room, 0.25), createSpot);
  };
  const low = rows > 0 ? first - (rows - 1) * (height + 0.2) - height / 2 - 0.15 : top;
  return { height, spots, low };
}

const boxOf = (xValues: number[], top: number, low: number): ScreenBox => ({
  screenX0: min(xValues) ?? -4,
  screenX1: max(xValues) ?? 4,
  screenY0: low,
  screenY1: top,
});

export function floorPlan(dimensions: Dimensions, textScale: number, isTall: boolean) {
  const { panel, sign } = dimensions;
  const floorLength = FLOOR;
  const signHeight = SIZE.sign * textScale;
  const panelLength = panel;
  const wait = isTall
    ? { x: 0, z: floorLength / 2 + 0.7 + panelLength / 2 }
    : { x: floorLength / 2 + 0.6 + panelLength / 2, z: 0 };
  const signZ = -floorLength / 2 - 0.35;
  const sign0 = size * (floorLength / 2) + 0.3 + signHeight / 2;
  const createSign = (signRow: number) => ({ y: yAt(signZ, sign0 + signRow * (signHeight + 0.12)), z: signZ });
  const signs = [0, 1].map(createSign);
  const pieceLow = isTall ? -size * (wait.z + panelLength / 2) : -size * (floorLength / 2);
  const room = Math.max(
    isTall ? floorLength : floorLength + 0.6 + panelLength,
    (max(flatMap(dimensions.plaques.floor)) ?? 0) * textScale + 0.4
  );
  const band = plaqueBand(dimensions.plaques.floor, textScale, room, pieceLow);
  const top = sign0 + signHeight + 0.12 + signHeight / 2 + 0.1;
  const xValues = [
    -floorLength / 2 - 0.2,
    floorLength / 2 + 0.2,
    wait.x + panelLength / 2 + 0.1,
    (-sign * textScale) / 2,
    (sign * textScale) / 2,
    -room / 2,
    room / 2,
  ];
  return {
    zone: "floor" as const,
    textScale,
    isTall,
    F: floorLength,
    wait,
    signs,
    plaqueHeight: band.height,
    plaqueSpots: band.spots,
    box: boxOf(xValues, top, band.low),
  };
}

export function rulerPlan(dimensions: Dimensions, textScale: number, isCurrentlyTall: boolean) {
  const markHeight = SIZE.mark * textScale;
  const rulerLength = Math.max(isCurrentlyTall ? 5 : 7, dimensions.ruler(textScale));
  const rowScreenY = (markRow: number) => screenY * PEG_TOP + 0.12 + markHeight / 2 + markRow * (markHeight + 0.1);
  const goldZ = 0.75;
  const goldScreenY = screenY * BEAM_Y - size * 0.35 - 0.12 - markHeight / 2;
  const gold = { y: yAt(goldZ, goldScreenY), z: goldZ };
  const room = Math.max(rulerLength, (max(flatMap(dimensions.plaques.ruler)) ?? 0) * textScale + 0.4);
  const band = plaqueBand(dimensions.plaques.ruler, textScale, room, goldScreenY - markHeight / 2);
  const ends = rulerLength / 2 + 0.55;
  const xValues = [-ends - 0.3, ends + 0.3, -room / 2, room / 2];
  const top = rowScreenY(1) + markHeight / 2 + 0.1;
  return {
    zone: "ruler" as const,
    textScale,
    isTall: isCurrentlyTall,
    rulerLength,
    rowY: (markRow: number) => rowScreenY(markRow) / screenY,
    gold,
    ends,
    plaqueHeight: band.height,
    plaqueSpots: band.spots,
    box: boxOf(xValues, top, band.low),
  };
}

export type FloorPlan = ReturnType<typeof floorPlan>;
export type RulerPlan = ReturnType<typeof rulerPlan>;
export type Plan = FloorPlan | RulerPlan;
