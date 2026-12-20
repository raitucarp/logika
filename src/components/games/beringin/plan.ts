import { flatMap, map } from "lodash-es";
import { symbolsOf } from "./rules-address";
import type { Base } from "./types";

/** Every address up to `depth` (ℕ* shows three successors per knot). */
export const allAddresses = (base: Base, depth: number): string[] => {
  if (depth <= 0) return [""];
  const below = allAddresses(base, depth - 1);
  const isDeepestAddress = (address: string) => address.length === depth - 1;
  const listChildAddresses = (address: string) => {
    const appendSymbol = (symbol: string) => address + symbol;
    return map(symbolsOf(base), appendSymbol);
  };
  return [...below, ...flatMap(below.filter(isDeepestAddress), listChildAddresses)];
};
