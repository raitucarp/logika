/**
 * Data shapes for "Tikar Anyaman Relasi". Every word the player reads comes
 * from `src/data/games/relasi-sebagai-himpunan.json`; code only references keys.
 */

/** A crossing of the loom: [row = first element, column = second element] as indices into `members`. */
export type Cell = [number, number];

export interface Cmp {
  op: "<" | "<=" | ">" | ">=" | "=";
  k: number;
}

/**
 * Which pairs ⟨x, y⟩ belong to a relation (x = row, y = column).
 * `rel` compares positions in `members` (listed in increasing order), `sub`
 * compares the members' sets; `x`, `y`, `xy` (product) and `sum` compare the
 * members' numeric values with a constant.
 */
export type Rule =
  | { rel: "lt" | "gt" | "eq" | "le" | "ge" | "ne" | "all" | "none" | "sub" }
  | { pairs: [string, string][] }
  | { x: Cmp }
  | { y: Cmp }
  | { xy: Cmp }
  | { sum: Cmp }
  | { or: Rule[] }
  | { and: Rule[] };

/**
 * Loom tools: `dot` dyes one crossing (one drop of dye); `row` dyes a whole
 * weft row {x} × A; `col` a whole warp column A × {y}; `id`, `lt`, `gt`, `all`
 * are pattern stamps for Id_A, <, > and A².
 */
export type ToolKind = "dot" | "row" | "col" | "id" | "lt" | "gt" | "all";

export interface ToolSpec {
  kind: ToolKind;
  /** Drops of dye (for `dot`) or stamp charges. */
  uses: number;
}

interface OrderBase {
  /** In-world name of the customer, e.g. "Pak Lurah". */
  customer: string;
  /** Lines of the order board (Unicode), e.g. ["L = {⟨x,y⟩ ∈ A² | x < y}"]. */
  sign: string[];
  /** Toast when the order opens (and when the board is hovered); may hold KaTeX. */
  say: string;
  /** Toast when the order is finished; may hold KaTeX. */
  done: string;
  /** The mat the customer wants (weave) or the old mat on the loom (decode). */
  rule: Rule;
  /** KaTeX name of the relation used in explanations, e.g. "L". */
  name: string;
  /** Body and hat colours of the customer figure. */
  look?: [string, string];
}

export interface WeaveOrder extends OrderBase {
  kind: "weave";
  /** KaTeX test for one crossing with `{x}` and `{y}`, e.g. "{x} < {y}". */
  test: string;
  /** Extra sentence when a diagonal crossing ⟨x, x⟩ was dyed by mistake. */
  diagNote?: string;
}

export interface Choice {
  /** Plaque text (Unicode). */
  sign: string;
  /** KaTeX version for explanations. */
  tex: string;
  rule: Rule;
}

export interface DecodeOrder extends OrderBase {
  kind: "decode";
  choices: Choice[];
}

export type Order = WeaveOrder | DecodeOrder;

export interface Spec {
  /** In-world name of the set, e.g. "A". */
  name: string;
  /** Members of A in increasing order (Unicode, also used by `pairs`). */
  members: string[];
  /** KaTeX versions of the members (defaults to `members`). */
  tex?: string[];
  /** Members as sets, for the `sub` rule (℘ of a set). */
  sets?: string[][];
  orders: Order[];
  tools: ToolSpec[];
  /** Inspections that may fail: the level is lost when they run out. */
  chances: number;
  /** Seconds before the market closes. */
  time: number;
  /** Seconds for three stars (together with no failed inspection). */
  par: number;
}

export type { Labels } from "./labels";
