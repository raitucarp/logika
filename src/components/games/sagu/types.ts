/**
 * Data shapes for "Jalur Olah Sagu Sentani". Every word the player reads
 * comes from `src/data/games/komposisi-fungsi.json`; code only references
 * keys. A station is a function (a table of argument ↦ value, or a rule on
 * numbers); a batch is one value travelling through the stations.
 */

export type { Labels } from "./labels";

/** The prop on a station's deck. */
export type StationLook = "rasp" | "trough" | "pot" | "oven" | "broth" | "plus" | "double" | "canoe" | "noken" | "sealed";

/** How a batch looks on its way (by its current value). */
export type ItemLook = "log" | "pile" | "lump" | "bowl" | "broth" | "slab" | "fish" | "grill" | "noken" | "stack";

export interface StationSpec {
  id: string;
  /** The name on the sign, used in compositions ("masak ∘ peras ∘ tokok"). */
  name: string;
  look: StationLook;
  /** Hover note (what the station does). */
  note: string;
  /** Lines under the name (default: the table, one "x ↦ y" per argument). Sealed stations show their kind instead. */
  sign?: string[];
  /** The table, argument ↦ value; its keys are the daerah asal. */
  map?: Record<string, string>;
  /** A rule on the natural numbers: x ↦ mul·x + add. */
  arith?: { mul: number; add: number };
  /** The daerah kawan (default: the values of `map`). */
  codomain?: string[];
  /** A closed hut: its table is hidden, its sign tells whether it is injektif or surjektif. */
  sealed?: boolean;
}

/** What a line order asks of the outcome over all its batches. */
export type Need = "separate" | "cover" | "both";

interface OrderBase {
  /** Seconds after the start when the order arrives (it comes earlier when the board is idle). */
  at: number;
  /** Seconds the order may take before it is late. */
  due: number;
  /** Card title instead of the composition (questions, special requests). */
  title?: string;
}

/**
 * Make `chain` (written as a composition, outermost first: g ∘ f is
 * ["g", "f"]) from one batch. `target` shows only the wanted dish; `laid`
 * means the line is already laid (with pots, the player picks the pot).
 */
export interface MakeOrder extends OrderBase {
  kind: "make";
  from: string;
  chain: string[];
  target?: boolean;
  laid?: boolean;
  /** Nelson's draft: a line already on the card that the player may keep or clear. */
  draft?: string[];
}

/** Lay a line and send every batch of `from` through it; the pots must show `need`. */
export interface LineOrder extends OrderBase {
  kind: "line";
  from: string[];
  need: Need;
}

/** A line already laid: will it keep `need` for every batch? Answer yes or no, then watch. */
export interface ClaimOrder extends OrderBase {
  kind: "claim";
  from: string[];
  chain: string[];
  need: Need;
}

export type Order = MakeOrder | LineOrder | ClaimOrder;

export interface Spec {
  stations: StationSpec[];
  orders: Order[];
  /** Serving pots at the end of the walkway (the daerah kawan); without them dishes go to the Ondofolo's house. */
  pots?: string[];
  /** Mistakes forgiven before the level is lost. */
  spare: number;
  /** Most stations one line may hold (default 3). */
  maxRoute?: number;
  /** Most penalty points (late + wasted + wrong) for three and for two stars (default [0, 2]). */
  stars?: [number, number];
  /** How each value looks (default: a noken). */
  looks?: Record<string, ItemLook>;
  /** Each click on a station shows the batch's path so far, value by value (early levels). */
  trace?: boolean;
}
