import type { TokenKind } from "../engine";

/**
 * Data shapes for "Pusaran Cermin Russell". Every word the player reads comes
 * from `src/data/games/paradoks-russell.json`; code only references keys.
 */

export type Tile = [number, number];

/**
 * A property φ(x) of a thing x in the hall (a fruit, a spice, or a cabinet).
 * Cabinets carry the tag `"lemari"`.
 */
export type Pred =
  | { readonly tag: string }
  | { readonly self: true }
  | { readonly holds: string }
  | { readonly heldBy: string }
  | { readonly empty: true }
  | { readonly is: string[] }
  | { readonly not: Pred }
  | { readonly and: Pred[] }
  | { readonly or: Pred[] };

/** A cabinet's rule: it holds exactly the things x with φ(x) (only those inside the hall when `inHall`). */
export interface RuleSpec {
  readonly pred: Pred;
  readonly inHall?: boolean;
}

export interface CabinetSpec {
  readonly id: string;
  /** In-world name (Unicode), e.g. "K". */
  readonly name: string;
  /** KaTeX name for explanations (defaults to `name`). */
  readonly tex?: string;
  /** Plaque above the cabinet, name included, e.g. "K = {x | x rempah}". */
  readonly sign: string;
  readonly at: Tile;
  /** Without a rule the cabinet is a plain one whose contents are fixed. */
  readonly rule?: RuleSpec;
  /** Starting catalogue cords (ids of things the cabinet holds). */
  readonly contents?: string[];
  /** Can be carried to an empty pedestal. */
  readonly movable?: boolean;
  /** Paradoxical only where it stands: declaring it impossible gives a hint instead. */
  readonly rescue?: boolean;
}

export interface ItemSpec {
  readonly id: string;
  readonly kind: TokenKind;
  /** In-world name, also used in explanations. */
  readonly name: string;
  readonly tags: string[];
  readonly at: Tile;
}

export interface HallSpec {
  /** Unicode and KaTeX name of the hall, e.g. "A". */
  readonly name: string;
  /** Inclusive tile corners of the carpeted hall. */
  readonly from: Tile;
  readonly to: Tile;
}

export interface Spec {
  /** Floor tiles `[cols, rows]`. */
  readonly size: Tile;
  readonly cabinets: CabinetSpec[];
  readonly items: ItemSpec[];
  readonly hall?: HallSpec;
  /** Empty pedestals movable cabinets may be carried to. */
  readonly spots?: Tile[];
  /** Tile of the consistency lamp and of the "impossible" stone. */
  readonly lamp: Tile;
  readonly stone: Tile;
  /** Lamp oil: every failed check or wrong "impossible" costs one. */
  readonly checks: number;
  /** Moves allowed for three stars (together with no mistakes). */
  readonly parMoves: number;
}

export interface Labels {
  readonly hudChecks: string;
  readonly hudMoves: string;
  readonly hudFixed: string;
  readonly hudEditing: string;
  readonly none: string;
  readonly emptySet: string;
  readonly or: string;
  readonly checkSign: string;
  readonly stoneSign: string;
  readonly hallSign: string;
  readonly serambiSign: string;
  readonly okMark: string;
  readonly badMark: string;
  readonly goneMark: string;
  readonly whereHall: string;
  readonly whereOut: string;
  readonly toastSelect: string;
  readonly toastLocked: string;
  readonly toastPickFirst: string;
  readonly toastAdd: string;
  readonly toastRemove: string;
  readonly toastSelfIn: string;
  readonly toastSelfOut: string;
  readonly toastMoved: string;
  readonly toastNotMovable: string;
  readonly toastStoneNeedPick: string;
  readonly toastDeclared: string;
  readonly toastDeclareWrong: string;
  readonly toastDeclarePlain: string;
  readonly toastRescue: string;
  readonly whyMissing: string;
  readonly whyExtra: string;
  readonly whyMissingSelf: string;
  readonly whyExtraSelf: string;
  readonly whyOutside: string;
  readonly whyParadoxIn: string;
  readonly whyParadoxOut: string;
  readonly floatParadoxIn: string;
  readonly floatParadoxOut: string;
  readonly winNote: string;
  readonly winNoteFirst: string;
  readonly loseReason: string;
}
