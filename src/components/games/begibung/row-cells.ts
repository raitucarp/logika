import { map, sum } from "lodash-es";
import type { ItemKind } from "./types";

interface MeasuredCell {
  kind: "empty" | "dots" | "item" | "ghost" | "far";
  index: number;
  width: number;
}

export type CellKind = "item" | "ghost" | "dots" | "far" | "empty";

/** A row as measured at text scale 1. */
export interface RowDimensions {
  readonly kind: ItemKind;
  /** Item count (finite) or window size (endless sets). */
  readonly itemCount: number;
  readonly endless: boolean;
  readonly hasTwoWays: boolean;
  readonly isFar: boolean;
  /** Indices before which a gap opens (two trays). */
  readonly breaks: number[];
  readonly itemWidth: number;
  /** Widest number the far slot may show. */
  readonly farWidth: number;
  readonly signWidth: number;
  readonly emptyWidth: number;
  readonly dotsWidth: number;
}

export interface Cell {
  readonly kind: CellKind;
  readonly x: number;
  /** Item index, or ghost order (1, 2 going outwards; negative on the left). */
  readonly index: number;
  readonly width: number;
}

const mirrorRowEnd = (end: MeasuredCell) => ({ ...end, index: -end.index });

export function rowCells(rowDimensions: RowDimensions, deltaX: number, textScale: number, isTall: boolean): Cell[] {
  const { dotsWidth, endless, hasTwoWays, itemCount, emptyWidth, breaks, farWidth, isFar } = rowDimensions;
  const dots = Math.max(0.5, dotsWidth * textScale + 0.12);
  const createGhost = (index: number) => ({ kind: "ghost" as const, width: deltaX, index });
  const ghosts = map(isTall ? [1] : [1, 2], createGhost);
  const ends = endless ? [...ghosts, { kind: "dots" as const, width: dots, index: 0 }] : [];
  const left = hasTwoWays ? [...ends].reverse().map(mirrorRowEnd) : [];
  const createItemCell = (_: unknown, index: number) => ({
    kind: "item" as const,
    width: deltaX + (breaks.includes(index) ? 0.6 : 0),
    index,
  });
  const core =
    itemCount === 0
      ? [{ kind: "empty" as const, width: emptyWidth * textScale + 0.5, index: 0 }]
      : map(Array.from({ length: itemCount }), createItemCell);
  const far = isFar
    ? [{ kind: "far" as const, width: Math.max(deltaX, farWidth * textScale + 0.24) + 0.3, index: 0 }]
    : [];
  const all = [...left, ...core, ...ends, ...far];
  const total = sum(map(all, "width"));
  const accumulateCellStarts = (accumulator: number[], cell: MeasuredCell, index: number) => [
    ...accumulator,
    index === 0 ? -total / 2 : accumulator[index - 1] + all[index - 1].width,
  ];
  const starts = all.reduce<number[]>(accumulateCellStarts, []);
  const createRowCell = ({ kind, index: otherIndex, width }: MeasuredCell, index: number) => ({
    kind,
    index: otherIndex,
    width: kind === "item" ? deltaX : width,
    x: starts[index] + width - (kind === "item" ? deltaX : width) / 2,
  });
  return map(all, createRowCell);
}
