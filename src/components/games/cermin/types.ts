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
  | { tag: string }
  | { self: true }
  | { holds: string }
  | { heldBy: string }
  | { empty: true }
  | { is: string[] }
  | { not: Pred }
  | { and: Pred[] }
  | { or: Pred[] };

/** A cabinet's rule: it holds exactly the things x with φ(x) (only those inside the hall when `inHall`). */
export interface RuleSpec {
  pred: Pred;
  inHall?: boolean;
}

export interface CabinetSpec {
  id: string;
  /** In-world name (Unicode), e.g. "K". */
  name: string;
  /** KaTeX name for explanations (defaults to `name`). */
  tex?: string;
  /** Plaque above the cabinet, name included, e.g. "K = {x | x rempah}". */
  sign: string;
  at: Tile;
  /** Without a rule the cabinet is a plain one whose contents are fixed. */
  rule?: RuleSpec;
  /** Starting catalogue cords (ids of things the cabinet holds). */
  contents?: string[];
  /** Can be carried to an empty pedestal. */
  movable?: boolean;
  /** Paradoxical only where it stands: declaring it impossible gives a hint instead. */
  rescue?: boolean;
}

export interface ItemSpec {
  id: string;
  kind: TokenKind;
  /** In-world name, also used in explanations. */
  name: string;
  tags: string[];
  at: Tile;
}

export interface HallSpec {
  /** Unicode and KaTeX name of the hall, e.g. "A". */
  name: string;
  /** Inclusive tile corners of the carpeted hall. */
  from: Tile;
  to: Tile;
}

export interface Spec {
  /** Floor tiles `[cols, rows]`. */
  size: Tile;
  cabinets: CabinetSpec[];
  items: ItemSpec[];
  hall?: HallSpec;
  /** Empty pedestals movable cabinets may be carried to. */
  spots?: Tile[];
  /** Tile of the consistency lamp and of the "impossible" stone. */
  lamp: Tile;
  stone: Tile;
  /** Lamp oil: every failed check or wrong "impossible" costs one. */
  checks: number;
  /** Moves allowed for three stars (together with no mistakes). */
  parMoves: number;
}

export interface Labels {
  hudChecks: string;
  hudMoves: string;
  hudFixed: string;
  hudEditing: string;
  none: string;
  emptySet: string;
  or: string;
  checkSign: string;
  stoneSign: string;
  hallSign: string;
  serambiSign: string;
  okMark: string;
  badMark: string;
  goneMark: string;
  whereHall: string;
  whereOut: string;
  toastSelect: string;
  toastLocked: string;
  toastPickFirst: string;
  toastAdd: string;
  toastRemove: string;
  toastSelfIn: string;
  toastSelfOut: string;
  toastMoved: string;
  toastNotMovable: string;
  toastStoneNeedPick: string;
  toastDeclared: string;
  toastDeclareWrong: string;
  toastDeclarePlain: string;
  toastRescue: string;
  whyMissing: string;
  whyExtra: string;
  whyMissingSelf: string;
  whyExtraSelf: string;
  whyOutside: string;
  whyParadoxIn: string;
  whyParadoxOut: string;
  floatParadoxIn: string;
  floatParadoxOut: string;
  winNote: string;
  winNoteFirst: string;
  loseReason: string;
}
