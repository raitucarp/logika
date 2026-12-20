import { constant, map, max, min, range } from "lodash-es";
import { match } from "ts-pattern";
import { finish, panelSizes } from "./panels";
import type { LoomPart, TextRatios } from "./plan";
import { level, rectangle } from "./shapes";

/**
 * Wide (landscape) arrangement: the order board left of the loom, the tool
 * rack a column of plaques right of it (the bell plaque last). Each panel is
 * hung level with the loom's top, middle or bottom (`anchors`) and pushed in
 * until it nearly touches the loom, its plates or its names.
 */

export type Anchor = "top" | "middle" | "bottom";
export const ANCHORS: Anchor[] = ["top", "middle", "bottom"];

export function arrangeWide(part: LoomPart, textRatios: TextRatios, [boardAt, rackAt]: [Anchor, Anchor]) {
  const { textSize, solid, bounds } = part;
  const sizes = panelSizes(textRatios, textSize);
  const centreY = (height: number, anchor: Anchor) =>
    match(anchor)
      .with("top", constant(bounds.screenY1 - height / 2))
      .with("middle", constant((bounds.screenY0 + bounds.screenY1) / 2))
      .with("bottom", constant(bounds.screenY0 + height / 2))
      .exhaustive();
  const by = centreY(sizes.boardHeight, boardAt);
  const right =
    (min(map(level(solid, by - sizes.boardHeight / 2 - sizes.reach, by + sizes.boardHeight / 2 + sizes.reach), 0)) ??
      bounds.screenX0) - sizes.gap;
  const board = rectangle(right - sizes.boardWidth / 2, by, sizes.boardWidth, sizes.boardHeight);
  const count = textRatios.slotCount + 1;
  const rackHeight = count * textSize + (count - 1) * sizes.rowGap + 2 * sizes.pad;
  const radiusY = centreY(rackHeight, rackAt);
  const left =
    (max(map(level(solid, radiusY - rackHeight / 2 - sizes.reach, radiusY + rackHeight / 2 + sizes.reach), 1)) ??
      bounds.screenX1) +
    sizes.gap +
    sizes.pad;
  const createCell = (index: number) =>
    rectangle(
      left + sizes.cellWidth / 2,
      radiusY + rackHeight / 2 - sizes.pad - textSize / 2 - index * (textSize + sizes.rowGap),
      sizes.cellWidth,
      textSize
    );
  const cells = map(range(count), createCell);
  return finish(part, board, cells, sizes.pad);
}
