/**
 * Data shapes for "Tikar Anyaman Relasi". Every word the player reads comes
 * from `src/data/games/relasi-sebagai-himpunan.json`; code only references keys.
 */

/** A crossing of the loom: [row = first element, column = second element] as indices into `members`. */
export type Cell = [number, number];

export interface Compare {
  readonly operation: "<" | "<=" | ">" | ">=" | "=";
  readonly threshold: number;
}

/**
 * Which pairs ⟨x, y⟩ belong to a relation (x = row, y = column).
 * `rel` compares positions in `members` (listed in increasing order), `sub`
 * compares the members' sets; `x`, `y`, `xy` (product) and `sum` compare the
 * members' numeric values with a constant.
 */
export type Rule =
  | { readonly relation: "lt" | "gt" | "eq" | "le" | "ge" | "ne" | "all" | "none" | "sub" }
  | { readonly pairs: [string, string][] }
  | { readonly x: Compare }
  | { readonly y: Compare }
  | { readonly product: Compare }
  | { readonly sum: Compare }
  | { readonly or: Rule[] }
  | { readonly and: Rule[] };

/**
 * Loom tools: `dot` dyes one crossing (one drop of dye); `row` dyes a whole
 * weft row {x} × A; `col` a whole warp column A × {y}; `id`, `lt`, `gt`, `all`
 * are pattern stamps for Id_A, <, > and A².
 */
export type ToolKind = "dot" | "row" | "col" | "id" | "lt" | "gt" | "all";

export interface ToolSpecification {
  readonly kind: ToolKind;
  /** Drops of dye (for `dot`) or stamp charges. */
  readonly uses: number;
}

interface OrderBase {
  /** In-world name of the customer, e.g. "Pak Lurah". */
  readonly customer: string;
  /** Lines of the order board (Unicode), e.g. ["L = {⟨x,y⟩ ∈ A² | x < y}"]. */
  readonly sign: string[];
  /** Toast when the order opens (and when the board is hovered); may hold KaTeX. */
  readonly say: string;
  /** Toast when the order is finished; may hold KaTeX. */
  readonly done: string;
  /** The mat the customer wants (weave) or the old mat on the loom (decode). */
  readonly rule: Rule;
  /** KaTeX name of the relation used in explanations, e.g. "L". */
  readonly name: string;
  /** Body and hat colours of the customer figure. */
  readonly look?: [string, string];
}

export interface WeaveOrder extends OrderBase {
  readonly kind: "weave";
  /** KaTeX test for one crossing with `{x}` and `{y}`, e.g. "{x} < {y}". */
  readonly test: string;
  /** Extra sentence when a diagonal crossing ⟨x, x⟩ was dyed by mistake. */
  readonly diagonalNote?: string;
}

export interface Choice {
  /** Plaque text (Unicode). */
  readonly sign: string;
  /** KaTeX version for explanations. */
  readonly tex: string;
  readonly rule: Rule;
}

export interface DecodeOrder extends OrderBase {
  readonly kind: "decode";
  readonly choices: Choice[];
}

export type Order = WeaveOrder | DecodeOrder;

export interface Specification {
  /** In-world name of the set, e.g. "A". */
  readonly name: string;
  /** Members of A in increasing order (Unicode, also used by `pairs`). */
  readonly members: string[];
  /** KaTeX versions of the members (defaults to `members`). */
  readonly tex?: string[];
  /** Members as sets, for the `sub` rule (℘ of a set). */
  readonly sets?: string[][];
  readonly orders: Order[];
  readonly tools: ToolSpecification[];
  /** Inspections that may fail: the level is lost when they run out. */
  readonly chances: number;
  /** Seconds before the market closes. */
  readonly time: number;
  /** Seconds for three stars (together with no failed inspection). */
  readonly par: number;
}

export type { Labels } from "./labels";
