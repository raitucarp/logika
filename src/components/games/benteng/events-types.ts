import { type LeakReason } from "./rules-types";
import type { Unit, Tower } from "./simulation-types";

export interface WaveEvent {
  index: number;
  toast?: string;
}

export interface FireEvent {
  readonly type: "fire";
  readonly tower: Tower;
  readonly unit: Unit;
}

export interface WhenKillInput {
  unit: Unit;
  bounty: number;
}

export interface WhenRefuseInput {
  unit: Unit;
  tower: Tower;
}

export interface HoldEvent {
  readonly type: "hold";
  readonly tower: Tower;
  readonly unit: Unit;
}

export interface WhenLeakInput {
  reason: LeakReason;
  unit: Unit;
}

export interface WhenEndInput {
  isWon: boolean;
}
