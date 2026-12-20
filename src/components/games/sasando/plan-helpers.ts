import { flatMap, map, max, reduce } from "lodash-es";

interface Item {
  isBreak: boolean;
  width: number;
}

export interface Plaque {
  readonly width: number;
  readonly isBreak: boolean;
}

export interface ScalePlaqueInput {
  width: number;
  isBreak: boolean;
}

export interface StepSpots {
  x: number;
  row: number;
}

/** Plaques of one step laid in rows no wider than `room`: centre x of each and its row. */
export function wrap(items: ScalePlaqueInput[], room: number, gap: number) {
  const accumulatePlaqueRows = (accumulator: number[][], item: Item, index: number) => {
    const lastRow = accumulator[accumulator.length - 1];
    const accumulateSpacedWidths = (total: number, index: number) => total + items[index].width + gap;
    const used = lastRow ? lastRow.reduce(accumulateSpacedWidths, 0) : Infinity;
    return lastRow && !item.isBreak && used + item.width <= room
      ? [...accumulator.slice(0, -1), [...lastRow, index]]
      : [...accumulator, [index]];
  };
  const rows = reduce(items, accumulatePlaqueRows, []);
  const createRowSpots = (row: number[], otherIndex: number) => {
    const accumulatePlainWidths = (total: number, index: number) => total + items[index].width;
    const total = row.reduce(accumulatePlainWidths, 0) + gap * (row.length - 1);
    const createSpotInRow = (index: number, position: number) => {
      const accumulateEarlierWidths = (total: number, earlierIndex: number) => total + items[earlierIndex].width + gap;
      return {
        x: -total / 2 + row.slice(0, position).reduce(accumulateEarlierWidths, 0) + items[index].width / 2,
        row: otherIndex,
      };
    };
    return map(row, createSpotInRow);
  };
  return flatMap(rows, createRowSpots);
}

export const readPlaqueWidths = (plaque: Plaque[]) => map(plaque, "width");

export const countPlaqueRows = (stepSpots: StepSpots[]) => (max(map(stepSpots, "row")) ?? -1) + 1;
