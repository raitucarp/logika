import { chunk, flatMap, map, max, min, range } from "lodash-es";
import { finish, panelSizes } from "./panels";
import type { LoomPart, TextRatios } from "./plan";
import { across, rectangle } from "./shapes";

/**
 * Tall (portrait) arrangement: the order board stands right above the loom,
 * the tool rack hangs below it, two plaques per row, the bell plaque last.
 */
export function arrangeTall(part: LoomPart, textRatios: TextRatios) {
  const { textSize, solid } = part;
  const sizes = panelSizes(textRatios, textSize);
  const boardBase =
    (max(map(across(solid, -sizes.boardWidth / 2 - sizes.reach, sizes.boardWidth / 2 + sizes.reach), 1)) ?? 0) +
    sizes.gap;
  const board = rectangle(0, boardBase + sizes.boardHeight / 2, sizes.boardWidth, sizes.boardHeight);
  const groups = chunk(range(textRatios.slotCount + 1), 2);
  const spans = (slotGroup: number[]): [number, number][] =>
    slotGroup.length > 1
      ? [
          [-sizes.columnGap / 2 - sizes.cellWidth, -sizes.columnGap / 2],
          [sizes.columnGap / 2, sizes.columnGap / 2 + sizes.cellWidth],
        ]
      : [[-sizes.cellWidth / 2, sizes.cellWidth / 2]];
  const measureSpanAcross = ([first, second]: [number, number]) =>
    map(across(solid, first - sizes.reach, second + sizes.reach), 0);
  const first = (min(flatMap(spans(groups[0]), measureSpanAcross)) ?? 0) - sizes.gap - sizes.pad;
  const createCell = (group: number[], index: number) => {
    const createCellRectangle = ([otherFirst, second]: [number, number]) =>
      rectangle(
        (otherFirst + second) / 2,
        first - textSize / 2 - index * (textSize + sizes.rowGap),
        sizes.cellWidth,
        textSize
      );
    return map(spans(group), createCellRectangle);
  };
  const cells = flatMap(groups, createCell);
  return finish(part, board, cells, sizes.pad);
}
