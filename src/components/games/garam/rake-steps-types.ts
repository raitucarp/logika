import type { Pan } from "./types";

export interface WhenRakedInput {
  number: number;
}

export interface WhenLaneInput {
  lane: number;
  left: Pan[];
}

export interface WhenOrderInput {
  lane: number;
  next: number;
}

export interface WhenClueInput {
  want: number;
  at: Pan;
  got: number;
}

export interface WhenPromisedInput {
  got: number;
  at: Pan;
}
