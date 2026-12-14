/**
 * Data shapes for "Saf Penari Saman". Every word the player reads comes from
 * `src/data/games/jenis-fungsi.json`; code only references keys.
 */

export type { Labels } from "./labels";

/** Aman Sabri's formation contracts: no empty mat, no shared mat, or both. */
export type Contract = "surjektif" | "injektif" | "bijektif";

/**
 * "atur": move the dancers' sashes (and roll mats on `gulung` rounds) until
 * the contract holds, or refuse an impossible one. "saksi": a chant sets the
 * formation; point out an empty and/or a shared mat (or clap when there is
 * none). "balik": walk the formation back, answering each mat's call with
 * the one dancer on it (refuse when a mat has none or two).
 */
export type RoundKind = "atur" | "saksi" | "balik";

/** Who sits where: dancer id → mat id. */
export type Assign = Record<string, string>;

export interface RoundSpec {
  kind: RoundKind;
  /** The contract of an "atur" round. */
  contract?: Contract;
  /** Aman Sabri's call, read out when the round opens. */
  call: string;
  /** The chant that set the formation (Unicode, on the board), e.g. "x ↦ x + 1". */
  rule?: string;
  /** Dancers kneeling in the saf, left to right (the domain). */
  dancers: string[];
  /** Mats in the front row, left to right (rolled ones included). */
  mats: string[];
  /** Starting formation; "keep" carries the previous round's for the dancers and mats still here. */
  start?: Assign | "keep";
  /** Mats rolled up at the start (default: carried by "keep", otherwise none). */
  rolled?: string[];
  /** Inen Fatimah lets the player roll and unroll empty mats (each costs a move). */
  gulung?: boolean;
  /** The sashes are tied: dancers cannot move. */
  kunci?: boolean;
  /** Both rows go on past what is shown (the saf of ℕ). */
  endless?: boolean;
  /** Beats in the bar; the formation is judged on the last one. */
  beats: number;
}

export interface Spec {
  /** Tempo of Aman Sabri's chant (beats per minute). */
  bpm: number;
  /** Semangat: each mistake costs one; the level is lost at zero. */
  spirit: number;
  /** Display names of dancers and mats by id (ids not listed show as they are, e.g. "0"). */
  names: Record<string, string>;
  /** Short in-world labels by id (e.g. "0" for "penari 0"); dancers without one show their name and their initial on the chips. */
  tags?: Record<string, string>;
  rounds: RoundSpec[];
}
