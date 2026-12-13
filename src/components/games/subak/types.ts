/**
 * Data shapes for "Subak Dua Mata Air". Every word the player reads comes from
 * `src/data/games/gabungan-dan-irisan.json`; code only references keys.
 */

/** `"*"` stands for the whole family of springs that are flowing (placed and open). */
export type FamilyRef = "*";

/** A set built from spring regions: a spring id, ∪, ∩ or ∖. */
export type SetExpr =
  | string
  | { union: SetExpr[] | FamilyRef }
  | { inter: SetExpr[] | FamilyRef }
  | { diff: [SetExpr, SetExpr] };

export type ReachShape = "diamond" | "square" | "cross";

export type CropKind = "padi" | "jagung" | "kacang" | "cabai" | "pura";

export interface SourceSpec {
  id: string;
  /** In-world name (Unicode, e.g. "A", "A₁"). */
  name: string;
  /** KaTeX name for explanations (defaults to `name`). */
  tex?: string;
  radius: number;
  shape?: ReachShape;
  /** Starting tile `[x, z]`; movable springs without it wait in the tray. */
  at?: [number, number];
  fixed?: boolean;
  /** Has a sluice gate the player can open or close (fixed springs only). */
  gate?: boolean;
  open?: boolean;
}

export interface CropSpec {
  kind: CropKind;
  /** Plot is happy when `x ∈ need` (or `x ∉ need` when `dry`). */
  need: SetExpr;
  dry?: boolean;
}

export interface Spec {
  /** Rows of tiles: "." free plot, "t" tree, "x" rock, other chars = keys of `crops`. */
  map: string[];
  crops: Record<string, CropSpec>;
  sources: SourceSpec[];
  /** How many times the water may be released before the season ends. */
  flows: number;
  /** Moves allowed for three stars (together with a first-try harvest). */
  parMoves: number;
  /** Pairs of springs whose regions must not meet anywhere: A ∩ B = ∅. */
  disjoint?: [string, string][];
  /** Name of the family of springs, e.g. "M" (Unicode) and "\\mathcal{M}" (KaTeX). */
  familyName?: string;
  familyTex?: string;
  /** Show the index set I of open gates in the HUD. */
  indexed?: boolean;
}

export interface Labels {
  hudFlows: string;
  hudMoves: string;
  hudHappy: string;
  hudIndex: string;
  flowButton: string;
  disjointSign: string;
  /** Portrait legend row next to a plot badge, e.g. "Jagung ∈ A∪B". */
  legendRow: string;
  and: string;
  noWater: string;
  emptyIndex: string;
  opIn: string;
  opUnion: string;
  opInter: string;
  opDiff: string;
  opNotIn: string;
  bigUnion: string;
  bigInter: string;
  cropPadi: string;
  cropJagung: string;
  cropKacang: string;
  cropCabai: string;
  cropPura: string;
  toastPlaced: string;
  toastBlocked: string;
  toastFixed: string;
  toastGateOpen: string;
  toastGateClosed: string;
  toastUnplaced: string;
  whyMissing: string;
  whyWet: string;
  whyDisjoint: string;
  winNote: string;
  winNoteFirst: string;
  loseReason: string;
}
