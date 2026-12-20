import type { Predicate } from "./types";

export interface WhenWithTagInput {
  tag: string;
}

export interface WhenWithHoldsInput {
  holds: string;
}

export interface WhenWithHeldByInput {
  heldBy: string;
}

export interface WhenListedInput {
  is: string[];
}

export interface WhenNegatedInput {
  not: Predicate;
}

export interface WhenConjunctionInput {
  and: Predicate[];
}

export interface WhenWithOrInput {
  or: Predicate[];
}

export interface CabinetResult {
  readonly id: string;
  readonly isOk: boolean;
  readonly missing: string[];
  readonly extra: string[];
  readonly isParadox: boolean;
}
