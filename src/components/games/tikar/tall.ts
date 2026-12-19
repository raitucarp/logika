import { chunk, flatMap, map, max, min, range } from "lodash-es";
import { finish, panelSizes } from "./panels";
import type { LoomPart, TextRatios } from "./plan";
import { across, rect } from "./shapes";

/**
 * Tall (portrait) arrangement: the order board stands right above the loom,
 * the tool rack hangs below it, two plaques per row, the bell plaque last.
 */
export function arrangeTall(part: LoomPart, textRatios: TextRatios) {
  const { u, solid } = part;
  const s = panelSizes(textRatios, u);
  const boardBase = (max(map(across(solid, -s.boardW / 2 - s.reach, s.boardW / 2 + s.reach), 1)) ?? 0) + s.gap;
  const board = rect(0, boardBase + s.boardH / 2, s.boardW, s.boardH);
  const groups = chunk(range(textRatios.slotCount + 1), 2);
  const spans = (g: number[]): [number, number][] =>
    g.length > 1 ? [[-s.colGap / 2 - s.cellW, -s.colGap / 2], [s.colGap / 2, s.colGap / 2 + s.cellW]] : [[-s.cellW / 2, s.cellW / 2]];
  const first = (min(flatMap(spans(groups[0]), ([a, b]) => map(across(solid, a - s.reach, b + s.reach), 0))) ?? 0) - s.gap - s.pad;
  const cells = flatMap(groups, (group, r) => map(spans(group), ([a, b]) => rect((a + b) / 2, first - u / 2 - r * (u + s.rowGap), s.cellW, u)));
  return finish(part, board, cells, s.pad);
}
