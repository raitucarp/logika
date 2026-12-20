import type { Crate } from "./board";
import type { Slip, MachineSpecification } from "./types";

export interface WhenSeaOrStuckInput {
  to: Slip;
}

export interface WhenFarNoneOrFarInkedOrEarlyInput {
  crate: Crate;
}

export interface WhenFarInput {
  crate: Crate;
  stall: number;
}

export interface WhenPushAndLoadedInput {
  crate: Crate;
  moved: Crate;
}

export interface WhenMergeInput {
  crate: Crate;
  other: Crate;
  made: Crate;
}

export interface WhenMachineInput {
  crate: Crate;
  machine: MachineSpecification;
}
