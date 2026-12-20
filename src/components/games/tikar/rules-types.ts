import type { Compare, Rule } from "./types";

export interface WhenWithRelationInput {
  relation: "sub" | "none" | "all" | "lt" | "gt" | "eq" | "le" | "ge" | "ne";
}

export interface WhenWithPairsInput {
  pairs: [string, string][];
}

export interface WhenWithXInput {
  x: Compare;
}

export interface WhenWithYInput {
  y: Compare;
}

export interface WhenWithProductInput {
  product: Compare;
}

export interface WhenWithSumInput {
  sum: Compare;
}

export interface WhenWithOrInput {
  or: Rule[];
}

export interface WhenAndInput {
  and: Rule[];
}

export interface IsFailedCountBelowOneInput {
  failed: number;
}
