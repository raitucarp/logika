/**
 * Data shapes for "Racikan Teh Kerinci". Every word the player reads comes
 * from `src/data/games/bilangan-rasional.json`; code only references keys.
 */

export type { Labels } from "./labels";

/**
 * A blend ⟨daun, air⟩: cups of tea leaves to kettles of water, both whole
 * numbers (negative on the far slopes), the water never zero. A bush of the
 * garden stands at the point ⟨a, b⟩ of the same name.
 */
export type Pair = [number, number];

/** Depati Ali's order: the strength the delivered bush must have. */
export type Order =
  /** One blend: any bush of the same strength (on the same rail) will do. */
  | { readonly kind: "takar"; readonly pair: Pair; readonly say?: string }
  /** The sum of two blends, [a, b] + [c, d] = [ad + bc, bd]. */
  | { readonly kind: "tambah"; readonly x: Pair; readonly y: Pair; readonly say?: string }
  /** The product of two blends, [a, b] × [c, d] = [ac, bd]. */
  | { readonly kind: "kali"; readonly x: Pair; readonly y: Pair; readonly say?: string }
  /** Any strength from `lo` up to `hi` (both included). */
  | { readonly kind: "antara"; readonly low: Pair; readonly high: Pair; readonly say?: string }
  /** A whole-number strength n, which is the blend [n, 1]. */
  | { readonly kind: "utuh"; readonly wholeNumber: number; readonly say?: string };

export type OrderKind = Order["kind"];

export interface Specification {
  /** The drawn window of the garden, inclusive: leaves a ∈ [a0, a1], water b ∈ [b0, b1] (b0 ≤ 0 ≤ b1). */
  readonly window: { readonly leaves: Pair; readonly water: Pair };
  /** Bushes ready to pick; every other bush in the window is still young. */
  readonly ripe: Pair[];
  /** Boulders standing at lattice points; a rail stops in front of them. */
  readonly rocks?: Pair[];
  /** Rails laid on an earlier day: one bush on each line. */
  readonly rails?: Pair[];
  /** Depati Ali's patience: each wrong bush costs one; the level is lost at zero. */
  readonly patience: number;
  /** Fewest new rails that serve every order (checked by the scratch solver). */
  readonly par: number;
  readonly orders: Order[];
}
