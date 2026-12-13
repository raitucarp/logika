import { flatMap, map } from "lodash-es";
import { symbolsOf } from "./rules-address";
import type { Base } from "./types";

/** Every address up to `depth` (ℕ* shows three successors per knot). */
export const allAddresses = (base: Base, depth: number): string[] => {
  if (depth <= 0) return [""];
  const below = allAddresses(base, depth - 1);
  return [...below, ...flatMap(below.filter((a) => a.length === depth - 1), (a) => map(symbolsOf(base), (s) => a + s))];
};
