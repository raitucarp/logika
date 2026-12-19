import { map, max, min, range } from "lodash-es";
import { match } from "ts-pattern";
import { finish, panelSizes } from "./panels";
import type { LoomPart, TextRatios } from "./plan";
import { level, rect } from "./shapes";

/**
 * Wide (landscape) arrangement: the order board left of the loom, the tool
 * rack a column of plaques right of it (the bell plaque last). Each panel is
 * hung level with the loom's top, middle or bottom (`anchors`) and pushed in
 * until it nearly touches the loom, its plates or its names.
 */

export type Anchor = "top" | "middle" | "bottom";
export const ANCHORS: Anchor[] = ["top", "middle", "bottom"];

export function arrangeWide(part: LoomPart, textRatios: TextRatios, [boardAt, rackAt]: [Anchor, Anchor]) {
  const { u, solid, bounds } = part;
  const s = panelSizes(textRatios, u);
  const centreY = (height: number, anchor: Anchor) =>
    match(anchor)
      .with("top", () => bounds.sy1 - height / 2)
      .with("middle", () => (bounds.sy0 + bounds.sy1) / 2)
      .with("bottom", () => bounds.sy0 + height / 2)
      .exhaustive();
  const by = centreY(s.boardH, boardAt);
  const right = (min(map(level(solid, by - s.boardH / 2 - s.reach, by + s.boardH / 2 + s.reach), 0)) ?? bounds.sx0) - s.gap;
  const board = rect(right - s.boardW / 2, by, s.boardW, s.boardH);
  const count = textRatios.slotCount + 1;
  const rackH = count * u + (count - 1) * s.rowGap + 2 * s.pad;
  const ry = centreY(rackH, rackAt);
  const left = (max(map(level(solid, ry - rackH / 2 - s.reach, ry + rackH / 2 + s.reach), 1)) ?? bounds.sx1) + s.gap + s.pad;
  const cells = map(range(count), (index) => rect(left + s.cellW / 2, ry + rackH / 2 - s.pad - u / 2 - index * (u + s.rowGap), s.cellW, u));
  return finish(part, board, cells, s.pad);
}
