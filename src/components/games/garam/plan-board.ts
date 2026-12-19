import { chunk, flatMap, map, max, sum } from "lodash-es";
import { PANEL, TEXT } from "./layout";
import type { Measure } from "./signs";
import { buttonsOf, statusSamples } from "./text";
import type { Labels, Spec } from "./types";

/**
 * The size of Nurul's tally board (in board units, before the text scale):
 * wide enough for the longest title, line and row of buttons of the level,
 * tall enough for its most lines and button rows. Buttons sit `perRow` to a
 * row; `buttonGrid` places them the same way for the planner and the board.
 */

export interface BoardShape {
  readonly w: number;
  readonly h: number;
  readonly lines: number;
  readonly perRow: number;
}

export const BUTTON_GAP = 0.16;

/** Centres (x) and row indices of buttons of the given widths, `perRow` to a row, rows centred. */
export function buttonGrid(widths: number[], perRow: number) {
  const rows = chunk(map(widths, (width, index) => ({ w: width, i: index })), Math.max(1, perRow));
  return flatMap(rows, (row, r) => {
    const rowW = sum(map(row, "w")) + BUTTON_GAP * (row.length - 1);
    return map(row, ({ i, w }, index) => ({
      i,
      row: r,
      x: sum(map(row.slice(0, index), "w")) + BUTTON_GAP * index + w / 2 - rowW / 2,
      rowW,
    }));
  });
}

export function boardShape(spec: Spec, labels: Labels, measure: Measure, perRow: number): BoardShape {
  const { rounds } = spec;
  const sets = flatMap(rounds, (round) => (round.kind === "rake" && round.choose ? [buttonsOf(round, labels, true), buttonsOf(round, labels, false)] : [buttonsOf(round, labels, false)]));
  const grids = map(sets, (set) => buttonGrid(map(set, ({ text }) => measure(text, TEXT.button)), perRow));
  const rowW = max(flatMap(grids, (grid) => map(grid, "rowW"))) ?? 0;
  const btnRows = max(map(grids, (grid) => (max(map(grid, "row")) ?? 0) + 1)) ?? 1;
  const statuses = statusSamples(spec, labels);
  const lines = max(map(rounds, ({ lines, kind }) => lines.length + (kind === "rake" ? 1 : 0))) ?? 1;
  const widest = (texts: string[], size: number) => max(map(texts, (text) => measure(text, size))) ?? 0;
  const width = Math.max(widest(map(rounds, "title"), TEXT.title) + 0.3, widest([...flatMap(rounds, "lines"), ...statuses], TEXT.line), rowW) + 0.5;
  const height = PANEL.pad + lines * PANEL.row + btnRows * PANEL.btn + PANEL.pad * 0.6;
  return { w: width, h: height, lines, perRow };
}
