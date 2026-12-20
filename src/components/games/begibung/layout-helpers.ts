import { map, max, range, uniq } from "lodash-es";
import { SIZE } from "./plan";
import { type RowDimensions } from "./row-cells";
import { measure } from "./sprites";
import type { Labels, Row } from "./types";

/**
 * Picks the arrangement for the canvas and the step: wide canvases show
 * seven members of an endless row, tall ones five. The text scale grows
 * until the smallest in-world text reaches 14 CSS px (12 on phones). Call
 * `fit()` every frame (it only acts when the canvas size changes) and
 * `refit()` when a new step opens.
 */
export const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

export function finiteDimensions(row: Row, labels: Labels): RowDimensions {
  const { emptyRow, dots } = labels;
  const { items, kind, endless, sign } = row;
  const startsNewGroup = (index: number) => (items[index].group ?? 0) !== (items[index - 1].group ?? 0);
  const breaks = range(1, Math.max(1, items.length)).filter(startsNewGroup);
  return {
    kind,
    itemCount: items.length,
    endless: !!endless,
    hasTwoWays: false,
    isFar: false,
    breaks,
    itemWidth: widest(map(items, "text"), SIZE.item),
    farWidth: 0,
    signWidth: measure(sign, SIZE.sign),
    emptyWidth: measure(emptyRow, SIZE.item),
    dotsWidth: measure(dots, SIZE.dots),
  };
}
