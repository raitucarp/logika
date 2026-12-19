import type { TileCoord } from "../engine/types";
import type { PathGeo } from "./path";
import type { LeakReason } from "./rules";
import type { Spec, TowerSpec, UnitKind, WaveSpec } from "./types";

/** Live state of one level; mutated in place by the simulation step. */

export interface Unit {
  readonly id: number;
  readonly kind: UnitKind;
  readonly label: string;
  s: number;
  readonly speed: number;
  hp: number;
  readonly maxHp: number;
  /** −1 while alive, else seconds since capture. */
  dying: number;
  /** Ids of towers that have had this wanderer in range. */
  seen: number[];
  /** Net tower holding this infinite sequence. */
  heldBy: number | null;
  /** Seconds a serpent has been gnawing at the gate. */
  drain: number;
  /** Beads of an infinite sequence (a window of a₁ a₂ a₃ …). */
  readonly beads: string[];
  isGone: boolean;
}

export interface Tower {
  readonly id: number;
  readonly spec: TowerSpec;
  readonly pad: number;
  readonly tile: TileCoord;
  cooldown: number;
}

export interface Pending {
  readonly at: number;
  readonly wave: WaveSpec;
  readonly label: string;
}

export interface SimState {
  readonly spec: Spec;
  readonly path: PathGeo;
  time: number;
  coins: number;
  lives: number;
  livesLost: number;
  /** Index of the next wave to launch. */
  wave: number;
  /** Seconds until the next wave (runs only while the path is clear). */
  countdown: number;
  queue: Pending[];
  units: Unit[];
  towers: Tower[];
  nextId: number;
  /** Hold-out timer after the last wave (null when the level has none or it has not started). */
  survive: number | null;
  status: "play" | "won" | "lost";
  lastReason: LeakReason | null;
}

export type SimEvent =
  | { readonly type: "wave"; readonly index: number; readonly toast?: string }
  | { readonly type: "spawn"; readonly unit: Unit }
  | { readonly type: "fire"; readonly tower: Tower; readonly unit: Unit }
  | { readonly type: "kill"; readonly unit: Unit; readonly bounty: number }
  | { readonly type: "refuse"; readonly tower: Tower; readonly unit: Unit }
  | { readonly type: "hold"; readonly tower: Tower; readonly unit: Unit }
  | { readonly type: "leak"; readonly unit: Unit; readonly reason: LeakReason }
  | { readonly type: "survive" }
  | { readonly type: "end"; readonly isWon: boolean };
