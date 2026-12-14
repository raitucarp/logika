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
  w: number;
  h: number;
  lines: number;
  perRow: number;
}

export const BUTTON_GAP = 0.16;

/** Centres (x) and row indices of buttons of the given widths, `perRow` to a row, rows centred. */
export function buttonGrid(widths: number[], perRow: number) {
  const rows = chunk(map(widths, (w, i) => ({ w, i })), Math.max(1, perRow));
  return flatMap(rows, (row, r) => {
    const rowW = sum(map(row, "w")) + BUTTON_GAP * (row.length - 1);
    return map(row, (b, j) => ({
      i: b.i,
      row: r,
      x: sum(map(row.slice(0, j), "w")) + BUTTON_GAP * j + b.w / 2 - rowW / 2,
      rowW,
    }));
  });
}

export function boardShape(spec: Spec, labels: Labels, measure: Measure, perRow: number): BoardShape {
  const rounds = spec.rounds;
  const sets = flatMap(rounds, (r) => (r.kind === "rake" && r.choose ? [buttonsOf(r, labels, true), buttonsOf(r, labels, false)] : [buttonsOf(r, labels, false)]));
  const grids = map(sets, (set) => buttonGrid(map(set, (b) => measure(b.text, TEXT.button)), perRow));
  const rowW = max(flatMap(grids, (g) => map(g, "rowW"))) ?? 0;
  const btnRows = max(map(grids, (g) => (max(map(g, "row")) ?? 0) + 1)) ?? 1;
  const statuses = statusSamples(spec, labels);
  const lines = max(map(rounds, (r) => r.lines.length + (r.kind === "rake" ? 1 : 0))) ?? 1;
  const widest = (texts: string[], size: number) => max(map(texts, (t) => measure(t, size))) ?? 0;
  const w = Math.max(widest(map(rounds, "title"), TEXT.title) + 0.3, widest([...flatMap(rounds, "lines"), ...statuses], TEXT.line), rowW) + 0.5;
  const h = PANEL.pad + lines * PANEL.row + btnRows * PANEL.btn + PANEL.pad * 0.6;
  return { w, h, lines, perRow };
}
