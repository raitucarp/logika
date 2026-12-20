import { flatMap, map, max, reduce } from "lodash-es";

export interface Spots {
  x: number;
  row: number;
}

export const GAP = 0.14;

export const PLAQUE_DEPTH = 0.5;

/** Plaques of one phase laid in rows no wider than `room`: centre x of each and its row. */
export function wrap(widths: number[], room: number, gap: number) {
  const wrapWidthIntoRows = (accumulator: number[][], width: number) => {
    const last = accumulator[accumulator.length - 1];
    const addWidthWithGap = (total: number, index: number) => total + widths[index] + gap;
    const used = last ? last.reduce(addWidthWithGap, 0) : Infinity;
    return last && used + width <= room
      ? [...accumulator.slice(0, -1), [...last, accumulator.flat().length]]
      : [...accumulator, [accumulator.flat().length]];
  };
  const rows = reduce(widths, wrapWidthIntoRows, []);
  const layOutPlaqueRow = (row: number[], otherIndex: number) => {
    const addPlaqueWidth = (total: number, index: number) => total + widths[index];
    const total = row.reduce(addPlaqueWidth, 0) + gap * (row.length - 1);
    const placePlaqueInRow = (index: number, position: number) => {
      const addEarlierWidth = (total: number, earlierIndex: number) => total + widths[earlierIndex] + gap;
      return { x: -total / 2 + row.slice(0, position).reduce(addEarlierWidth, 0) + widths[index] / 2, row: otherIndex };
    };
    return map(row, placePlaqueInRow);
  };
  return flatMap(rows, layOutPlaqueRow);
}

export const countPlaqueRows = (spots: Spots[]) => (max(map(spots, "row")) ?? -1) + 1;
