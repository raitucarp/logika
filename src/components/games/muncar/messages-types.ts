import type { Crate } from "./board";
import type { Slip, MachineSpecification } from "./types";

export interface WhenWallInput {
  hasSea: boolean;
}

export interface WhenSeaInput {
  crate: Crate;
  to: Slip;
}

export interface WhenPushInput {
  isLoaded: boolean;
  crate: Crate;
  moved: Crate;
}

export interface WhenEarlyInput {
  smaller: Crate;
  crate: Crate;
}

export interface WhenFarInput {
  crate: Crate;
  stall: number;
}

export interface WhenFarNoneInput {
  crate: Crate;
}

export interface WhenMergeInput {
  crate: Crate;
  other: Crate;
  made: Crate;
}

export interface WhenMergeStuckInput {
  crate: Crate;
  other: Crate;
  to: Slip;
}

export interface WhenMachineInput {
  crate: Crate;
  machine: MachineSpecification;
}

export interface WhenMachineStuckInput {
  crate: Crate;
  machine: MachineSpecification;
  to: Slip;
}

export interface WhenShedInput {
  shedNumber: number;
  made: Crate;
}

export interface WhenShedWrongAndFlipInput {
  shedNumber: number;
}

export interface WhenShedBusyInput {
  shedNumber: number;
  to: Slip;
}
