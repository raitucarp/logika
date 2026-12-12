/**
 * Data shapes for "Pendapa Tiga Keberatan". Every word the player reads comes
 * from `src/data/games/renungan-relasi.json`; code only references keys.
 */

/** The two scribes and their mirror-image filing codes. */
export type Coding = "kiri" | "kanan";

/** Places a box (or a proposal) can be sent to. */
export type Station = Coding | "both" | "tolak" | "terima";

/** Relations an archive may store: n < m, n ≤ m, or x ∈ y. */
export type Rel = "lt" | "le" | "in";

export interface ObjectSpec {
  id: string;
  /** In-world name (Unicode), e.g. "2" or "A". */
  name: string;
  look: "kepeng" | "bakul" | "pala";
  /** Number value (for < and ≤). */
  value?: number;
  /** Ids of the things this object holds (for ∈). */
  members?: string[];
  /** Hover explanation, e.g. "A = {pala}". */
  note?: string;
}

export interface ArchiveSpec {
  /** Unicode name of the archive set, e.g. "R". */
  name: string;
  /** Plaque on the chest, e.g. "R = {⟨n,m⟩ | n < m}". */
  sign: string;
  /** What the archive keeps; without it the archive keeps any message. */
  rel?: Rel;
  /** Objects the relation is restricted to. */
  over?: string[];
}

export interface TileSpec {
  id: string;
  /** Unicode text; predicates show their empty places, e.g. "_ ∈ _". */
  text: string;
  kind: "name" | "pred";
  note?: string;
}

export type Pair = [string, string];

export type TaskSpec =
  | { kind: "pack"; pair: Pair; to: Coding }
  | { kind: "unpack"; pair: Pair; from: Coding }
  | { kind: "sort"; box: string[][] }
  | { kind: "judge"; text: string; verdict: "terima" | "tolak"; why: string; chain?: string[] }
  | { kind: "argue"; ask: string; accept: string[][]; ok: string; why?: Record<string, string> };

export type TaskKind = TaskSpec["kind"];

export interface Spec {
  /** Tokens on the tray (packing and reading). */
  objects: ObjectSpec[];
  archives: Partial<Record<Coding, ArchiveSpec>>;
  /** Show the "R & S" bench for boxes both archives keep. */
  bench?: boolean;
  /** Show the ornate "chest of all memberships". */
  grand?: boolean;
  tiles?: TileSpec[];
  tasks: TaskSpec[];
  /** Mistakes allowed before the elders lose trust. */
  trust: number;
  /** Incense: seconds before the session ends. */
  seconds: number;
  /** Finish within this many seconds (and without mistakes) for three stars. */
  parSeconds: number;
}

export type { Labels } from "./labels";
