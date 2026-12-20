import type { TileCoordinate } from "../engine/types";
import type { PathGeometry } from "./path";
import type { LeakReason } from "./rules-types";
import type { Specification, TowerSpecification, UnitKind, WaveSpecification } from "./types";

/** Live state of one level; mutated in place by the simulation step. */

export interface Unit {
  readonly id: number;
  readonly kind: UnitKind;
  readonly label: string;
  distance: number;
  readonly speed: number;
  health: number;
  readonly maxHealth: number;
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
  readonly specification: TowerSpecification;
  readonly pad: number;
  readonly tile: TileCoordinate;
  cooldown: number;
}

export interface Pending {
  readonly at: number;
  readonly wave: WaveSpecification;
  readonly label: string;
}

export interface SimulationState {
  readonly specification: Specification;
  readonly path: PathGeometry;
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

export type SimulationEvent =
  | { readonly type: "wave"; readonly index: number; readonly toast?: string }
  | { readonly type: "spawn"; readonly unit: Unit }
  | { readonly type: "fire"; readonly tower: Tower; readonly unit: Unit }
  | { readonly type: "kill"; readonly unit: Unit; readonly bounty: number }
  | { readonly type: "refuse"; readonly tower: Tower; readonly unit: Unit }
  | { readonly type: "hold"; readonly tower: Tower; readonly unit: Unit }
  | { readonly type: "leak"; readonly unit: Unit; readonly reason: LeakReason }
  | { readonly type: "survive" }
  | { readonly type: "end"; readonly isWon: boolean };
