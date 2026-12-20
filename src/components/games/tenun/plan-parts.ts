import { match } from "ts-pattern";
import { constant } from "lodash-es";

/** Measures shared by the portrait plan: projection factors, gaps and the room each piece takes. */

export const screenY = Math.sqrt(2 / 3);
export const size = 1 / Math.sqrt(3);
/** CSS px per unit of label size: a 0.28 label (the smallest) gets 0.28 · 66 · ⅔ ≈ 12.3 px glyphs on phones, ≈ 14.9 px on tablets. */
export const textPixels = (width: number) => (width < 500 ? 66 : 80);
export const BENCH_SCALE = 1.35;
export const GAP = 0.16;
export const ITEM_GAP = 0.14;
export const COLUMN_GAP = 0.3;

/** Widths of the level's signs at text scale 1 (largest over its orders; `full`: a tool sign in one line). */
export interface Dimensions {
  readonly title: number;
  readonly who: number;
  readonly what: number;
  readonly column: number;
  readonly columnLines: number;
  readonly tool: number;
  readonly full: number;
  readonly rack: number;
  readonly urai: number;
  readonly antar: number;
  readonly spools: number;
}

export type ItemKind = "rack" | "tool" | "urai" | "antar" | "buttons";

/** Depth z at which a point of height y shows at screen height sy. */
export const zAt = (y: number, otherScreenY: number) => (screenY * y - otherScreenY) / size;

/** Screen height (relative to the piece's base) of the top of its sign stack and of its front foot. */
export const reach = (kind: ItemKind, textScale: number) => {
  const whenTool = () => ({ top: screenY * 0.3 + 0.62 * textScale, foot: -size * 0.36 - 0.05 });
  const whenRack = () => ({ top: screenY * 1.06 + 0.5 * textScale, foot: -size * 0.4 });
  const whenNotButtons = () => ({ top: screenY * 0.62 + 0.3 * textScale, foot: -size * 0.34 - 0.05 });
  const otherwiseButtonReach = () => ({
    top: screenY * 0.62 + 0.3 * textScale + (size * buttonGap(textScale)) / 2,
    foot: -size * 0.34 - 0.05 - (size * buttonGap(textScale)) / 2,
  });
  return match(kind)
    .when(constant(kind === "tool"), whenTool)
    .when(constant(kind === "rack"), whenRack)
    .when(constant(kind !== "buttons"), whenNotButtons)
    .otherwise(otherwiseButtonReach);
};

/** Depth between Urai (behind) and Antar (in front) so the sign of Antar clears the chest of Urai. */
export const buttonGap = (textScale: number) => (0.76 + 0.3 * textScale) / size;
