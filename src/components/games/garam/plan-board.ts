import { chunk, flatMap, map, max, sum } from "lodash-es";
import { PANEL, TEXT } from "./layout";
import type { Measure } from "./signs";
import { buttonsOf, statusSamples } from "./text";
import type { Labels, Specification, Round } from "./types";
import type { PanelButton } from "./text";

interface PlaceButtonRowInput {
  width: number;
  index: number;
}

interface PlaceButtonInput {
  index: number;
  width: number;
}

interface Grid {
  index: number;
  row: number;
  x: number;
  rowWidth: number;
}

/**
 * The size of Nurul's tally board (in board units, before the text scale):
 * wide enough for the longest title, line and row of buttons of the level,
 * tall enough for its most lines and button rows. Buttons sit `perRow` to a
 * row; `buttonGrid` places them the same way for the planner and the board.
 */

export interface BoardShape {
  readonly width: number;
  readonly height: number;
  readonly lines: number;
  readonly perRow: number;
}

export const BUTTON_GAP = 0.16;

const createRow = (width: number, index: number) => ({ width, index });

/** Centres (x) and row indices of buttons of the given widths, `perRow` to a row, rows centred. */
export function buttonGrid(widths: number[], perRow: number) {
  const rows = chunk(map(widths, createRow), Math.max(1, perRow));
  const placeButtonRow = (row: PlaceButtonRowInput[], otherIndex: number) => {
    const rowWidth = sum(map(row, "width")) + BUTTON_GAP * (row.length - 1);
    const placeButton = ({ index: anotherIndex, width }: PlaceButtonInput, index: number) => ({
      index: anotherIndex,
      row: otherIndex,
      x: sum(map(row.slice(0, index), "width")) + BUTTON_GAP * index + width / 2 - rowWidth / 2,
      rowWidth,
    });
    return map(row, placeButton);
  };
  return flatMap(rows, placeButtonRow);
}

const readRowWidths = (grid: Grid[]) => map(grid, "rowWidth");
const countButtonRows = (grid: Grid[]) => (max(map(grid, "row")) ?? 0) + 1;
const countRoundLines = ({ lines, kind }: Round) => lines.length + (kind === "rake" ? 1 : 0);

export function boardShape(specification: Specification, labels: Labels, measure: Measure, perRow: number): BoardShape {
  const { rounds } = specification;
  const listRoundButtons = (round: Round) =>
    round.kind === "rake" && round.choose
      ? [buttonsOf(round, labels, true), buttonsOf(round, labels, false)]
      : [buttonsOf(round, labels, false)];
  const sets = flatMap(rounds, listRoundButtons);
  const createGrid = (set: PanelButton[]) => {
    const measureButton = ({ text }: PanelButton) => measure(text, TEXT.button);
    return buttonGrid(map(set, measureButton), perRow);
  };
  const grids = map(sets, createGrid);
  const rowWidth = max(flatMap(grids, readRowWidths)) ?? 0;
  const buttonRows = max(map(grids, countButtonRows)) ?? 1;
  const statuses = statusSamples(specification, labels);
  const lines = max(map(rounds, countRoundLines)) ?? 1;
  const widest = (texts: string[], size: number) => {
    const measureText = (text: string) => measure(text, size);
    return max(map(texts, measureText)) ?? 0;
  };
  const width =
    Math.max(
      widest(map(rounds, "title"), TEXT.title) + 0.3,
      widest([...flatMap(rounds, "lines"), ...statuses], TEXT.line),
      rowWidth
    ) + 0.5;
  const height = PANEL.pad + lines * PANEL.row + buttonRows * PANEL.button + PANEL.pad * 0.6;
  return { width, height, lines, perRow };
}
