/**
 * Data shapes for "Subak Dua Mata Air". Every word the player reads comes from
 * `src/data/games/gabungan-dan-irisan.json`; code only references keys.
 */

/** `"*"` stands for the whole family of springs that are flowing (placed and open). */
export type FamilyRef = "*";

/** A set built from spring regions: a spring id, ∪, ∩ or ∖. */
export type SetExpression =
  | string
  | { readonly union: SetExpression[] | FamilyRef }
  | { readonly inter: SetExpression[] | FamilyRef }
  | { readonly difference: [SetExpression, SetExpression] };

export type ReachShape = "diamond" | "square" | "cross";

export type CropKind = "padi" | "jagung" | "kacang" | "cabai" | "pura";

export interface SourceSpecification {
  readonly id: string;
  /** In-world name (Unicode, e.g. "A", "A₁"). */
  readonly name: string;
  /** KaTeX name for explanations (defaults to `name`). */
  readonly tex?: string;
  readonly radius: number;
  readonly shape?: ReachShape;
  /** Starting tile `[x, z]`; movable springs without it wait in the tray. */
  readonly at?: [number, number];
  readonly fixed?: boolean;
  /** Has a sluice gate the player can open or close (fixed springs only). */
  readonly gate?: boolean;
  readonly open?: boolean;
}

export interface CropSpecification {
  readonly kind: CropKind;
  /** Plot is happy when `x ∈ need` (or `x ∉ need` when `dry`). */
  readonly need: SetExpression;
  readonly dry?: boolean;
}

export interface Specification {
  /** Rows of tiles: "." free plot, "t" tree, "x" rock, other chars = keys of `crops`. */
  readonly map: string[];
  readonly crops: Record<string, CropSpecification>;
  readonly sources: SourceSpecification[];
  /** How many times the water may be released before the season ends. */
  readonly flows: number;
  /** Moves allowed for three stars (together with a first-try harvest). */
  readonly parMoves: number;
  /** Pairs of springs whose regions must not meet anywhere: A ∩ B = ∅. */
  readonly disjoint?: [string, string][];
  /** Name of the family of springs, e.g. "M" (Unicode) and "\\mathcal{M}" (KaTeX). */
  readonly familyName?: string;
  readonly familyTex?: string;
  /** Show the index set I of open gates in the HUD. */
  readonly indexed?: boolean;
}

export interface Labels {
  readonly hudFlows: string;
  readonly hudMoves: string;
  readonly hudHappy: string;
  readonly hudIndex: string;
  readonly flowButton: string;
  readonly disjointSign: string;
  /** Portrait legend row next to a plot badge, e.g. "Jagung ∈ A∪B". */
  readonly legendRow: string;
  readonly and: string;
  readonly noWater: string;
  readonly emptyIndex: string;
  readonly operationIn: string;
  readonly operationUnion: string;
  readonly operationInter: string;
  readonly operationDifference: string;
  readonly operationNotIn: string;
  readonly bigUnion: string;
  readonly bigInter: string;
  readonly cropPadi: string;
  readonly cropJagung: string;
  readonly cropKacang: string;
  readonly cropCabai: string;
  readonly cropPura: string;
  readonly toastPlaced: string;
  readonly toastBlocked: string;
  readonly toastFixed: string;
  readonly toastGateOpen: string;
  readonly toastGateClosed: string;
  readonly toastUnplaced: string;
  readonly whyMissing: string;
  readonly whyWet: string;
  readonly whyDisjoint: string;
  readonly winNote: string;
  readonly winNoteFirst: string;
  readonly loseReason: string;
}
