import { flatMap, map } from "lodash-es";
import { type Edge } from "./types";
import type { CreateShortcutEdgeInput } from "./rules-types";

export const pairsOf = (ids: string[]): Edge[] => {
  const createPair = (x: string) => {
    const pairWithStall = (y: string): Edge => [x, y];
    return map(ids, pairWithStall);
  };
  return flatMap(ids, createPair);
};

export const triplesOf = (ids: string[]) => {
  const createTriple = ([x, y]: Edge) => {
    const extendToTriple = (z: string) => ({ x, y, z });
    return map(ids, extendToTriple);
  };
  return flatMap(pairsOf(ids), createTriple);
};

export const createLoopEdge = (x: string): Edge => [x, x];

export const createShortcutEdge = ({ x, z }: CreateShortcutEdgeInput): Edge => [x, z];

export const whenCleanAndThrifty = () => 3 as const;

export const whenFew = () => 2 as const;

export const otherwiseOneStar = () => 1 as const;
