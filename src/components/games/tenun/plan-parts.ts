import { match } from "ts-pattern";

/** Measures shared by the portrait plan: projection factors, gaps and the room each piece takes. */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** CSS px per unit of label size: a 0.28 label (the smallest) gets 0.28 · 66 · ⅔ ≈ 12.3 px glyphs on phones, ≈ 14.9 px on tablets. */
export const textPx = (width: number) => (width < 500 ? 66 : 80);
export const BENCH_SCALE = 1.35;
export const GAP = 0.16;
export const ITEM_GAP = 0.14;
export const COL_GAP = 0.3;

/** Widths of the level's signs at text scale 1 (largest over its orders; `full`: a tool sign in one line). */
export interface Dims {
  readonly title: number;
  readonly who: number;
  readonly what: number;
  readonly col: number;
  readonly colLines: number;
  readonly tool: number;
  readonly full: number;
  readonly rack: number;
  readonly urai: number;
  readonly antar: number;
  readonly spools: number;
}

export type ItemKind = "rack" | "tool" | "urai" | "antar" | "buttons";

/** Depth z at which a point of height y shows at screen height sy. */
export const zAt = (y: number, sy: number) => (SY * y - sy) / SZ;

/** Screen height (relative to the piece's base) of the top of its sign stack and of its front foot. */
export const reach = (kind: ItemKind, k: number) =>
  match(kind)
    .when(() => kind === "tool", () => ({ top: SY * 0.3 + 0.62 * k, foot: -SZ * 0.36 - 0.05 }))
    .when(() => kind === "rack", () => ({ top: SY * 1.06 + 0.5 * k, foot: -SZ * 0.4 }))
    .when(() => kind !== "buttons", () => ({ top: SY * 0.62 + 0.3 * k, foot: -SZ * 0.34 - 0.05 }))
    .otherwise(() => ({ top: SY * 0.62 + 0.3 * k + (SZ * buttonGap(k)) / 2, foot: -SZ * 0.34 - 0.05 - (SZ * buttonGap(k)) / 2 }));

/** Depth between Urai (behind) and Antar (in front) so the sign of Antar clears the chest of Urai. */
export const buttonGap = (k: number) => (0.76 + 0.3 * k) / SZ;
