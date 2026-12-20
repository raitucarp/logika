/**
 * Data shapes for "Pendapa Tiga Keberatan". Every word the player reads comes
 * from `src/data/games/renungan-relasi.json`; code only references keys.
 */

/** The two scribes and their mirror-image filing codes. */
export type Coding = "kiri" | "kanan";
export const CODINGS: Coding[] = ["kiri", "kanan"];

/** Places a box (or a proposal) can be sent to. */
export type Station = Coding | "both" | "tolak" | "terima";

/** Relations an archive may store: n < m, n ≤ m, or x ∈ y. */
export type Relation = "lt" | "le" | "in";

export interface ObjectSpecification {
  readonly id: string;
  /** In-world name (Unicode), e.g. "2" or "A". */
  readonly name: string;
  readonly look: "kepeng" | "bakul" | "pala";
  /** Number value (for < and ≤). */
  readonly value?: number;
  /** Ids of the things this object holds (for ∈). */
  readonly members?: string[];
  /** Hover explanation, e.g. "A = {pala}". */
  readonly note?: string;
}

export interface ArchiveSpecification {
  /** Unicode name of the archive set, e.g. "R". */
  readonly name: string;
  /** Plaque on the chest, e.g. "R = {⟨n,m⟩ | n < m}". */
  readonly sign: string;
  /** What the archive keeps; without it the archive keeps any message. */
  readonly relation?: Relation;
  /** Objects the relation is restricted to. */
  readonly over?: string[];
}

export interface TileSpecification {
  readonly id: string;
  /** Unicode text; predicates show their empty places, e.g. "_ ∈ _". */
  readonly text: string;
  readonly kind: "name" | "pred";
  readonly note?: string;
}

export type Pair = [string, string];

export type TaskSpecification =
  | { readonly kind: "pack"; readonly pair: Pair; readonly to: Coding }
  | { readonly kind: "unpack"; readonly pair: Pair; readonly from: Coding }
  | { readonly kind: "sort"; readonly box: string[][] }
  | {
      readonly kind: "judge";
      readonly text: string;
      readonly verdict: "terima" | "tolak";
      readonly why: string;
      readonly chain?: string[];
    }
  | {
      readonly kind: "argue";
      readonly ask: string;
      readonly accept: string[][];
      readonly ok: string;
      readonly why?: Record<string, string>;
    };

export type TaskKind = TaskSpecification["kind"];

export interface Specification {
  /** Tokens on the tray (packing and reading). */
  readonly objects: ObjectSpecification[];
  readonly archives: Partial<Record<Coding, ArchiveSpecification>>;
  /** Show the "R & S" bench for boxes both archives keep. */
  readonly bench?: boolean;
  /** Show the ornate "chest of all memberships". */
  readonly grand?: boolean;
  readonly tiles?: TileSpecification[];
  readonly tasks: TaskSpecification[];
  /** Mistakes allowed before the elders lose trust. */
  readonly trust: number;
  /** Incense: seconds before the session ends. */
  readonly seconds: number;
  /** Finish within this many seconds (and without mistakes) for three stars. */
  readonly targetSeconds: number;
}

export type { Labels } from "./labels";
