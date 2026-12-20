import type { Coordinate } from "./types";

export interface WhenMoveInput {
  direction: Coordinate;
}

export interface WhenActInput {
  index?: number;
}

export interface WalkerState {
  queue: Array<() => Coordinate>;
  isRunning: boolean;
}
