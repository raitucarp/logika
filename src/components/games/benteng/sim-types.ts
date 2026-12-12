import type { TileCoord } from "../engine/types";
import type { PathGeo } from "./path";
import type { LeakReason } from "./rules";
import type { Spec, TowerSpec, UnitKind, WaveSpec } from "./types";

/** Live state of one level; mutated in place by the simulation step. */

export interface Unit {
  id: number;
  kind: UnitKind;
  label: string;
  s: number;
  speed: number;
  hp: number;
  maxHp: number;
  /** −1 while alive, else seconds since capture. */
  dying: number;
  /** Ids of towers that have had this wanderer in range. */
  seen: number[];
  /** Net tower holding this infinite sequence. */
  heldBy: number | null;
  /** Seconds a serpent has been gnawing at the gate. */
  drain: number;
  /** Beads of an infinite sequence (a window of a₁ a₂ a₃ …). */
  beads: string[];
  gone: boolean;
}

export interface Tower {
  id: number;
  spec: TowerSpec;
  pad: number;
  tile: TileCoord;
  cooldown: number;
}

export interface Pending {
  at: number;
  wave: WaveSpec;
  label: string;
}

export interface SimState {
  spec: Spec;
  path: PathGeo;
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
  | { type: "wave"; index: number; toast?: string }
  | { type: "spawn"; unit: Unit }
  | { type: "fire"; tower: Tower; unit: Unit }
  | { type: "kill"; unit: Unit; bounty: number }
  | { type: "refuse"; tower: Tower; unit: Unit }
  | { type: "hold"; tower: Tower; unit: Unit }
  | { type: "leak"; unit: Unit; reason: LeakReason }
  | { type: "survive" }
  | { type: "end"; won: boolean };
