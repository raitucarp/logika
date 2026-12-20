import { indexOf, map } from "lodash-es";
import type { InverseMap, Table } from "./inverse-map";

/** The five lines of the proof that a left inverse g and a right inverse h agree at y. */
export type ChainKey = "pick" | "right" | "rewrite" | "left" | "conclude";
export const CHAIN_KEYS: ChainKey[] = ["pick", "right", "rewrite", "left", "conclude"];

/** The values the chain talks about, for one spelling y. */
export interface ChainFacts {
  readonly y: string;
  /** h(y) */
  readonly x: string | undefined;
  /** f(h(y)) */
  readonly forwardImage: string | undefined;
  /** g(f(h(y))) */
  readonly returnImage: string | undefined;
  /** g(y) */
  readonly backwardImage: string | undefined;
}

export interface ChainStep {
  readonly key: ChainKey;
  readonly isOk: boolean;
}

export function chainFacts(map: InverseMap, leftInverse: Table, rightInverse: Table, y: string): ChainFacts {
  const x = rightInverse[y];
  const effects = x === undefined ? undefined : map.forward[x];
  const graphics = effects === undefined ? undefined : leftInverse[effects];
  return { y, x, forwardImage: effects, returnImage: graphics, backwardImage: leftInverse[y] };
}

/**
 * Which lines really hold at y: h(y) is some sign; f(h(y)) = y (h is a right inverse here);
 * g(y) = g(f(h(y))); g(f(h(y))) = h(y) (g is a left inverse at h(y)); so g(y) = h(y).
 */
export function chainSteps(facts: ChainFacts): ChainStep[] {
  const holding: Record<ChainKey, boolean> = {
    pick: facts.x !== undefined,
    right: facts.forwardImage === facts.y,
    rewrite: facts.backwardImage !== undefined && facts.backwardImage === facts.returnImage,
    left: facts.x !== undefined && facts.returnImage === facts.x,
    conclude: facts.x !== undefined && facts.backwardImage === facts.x,
  };
  const createChainStep = (key: ChainKey) => ({ key, isOk: holding[key] });
  return map(CHAIN_KEYS, createChainStep);
}

/** Daeng Mappe changes his sheet at y to the next sign of A (wrapping round). */
export function cycleAt(signs: string[], table: Table, y: string): Table {
  const at = indexOf(signs, table[y]);
  return { ...table, [y]: signs[(at + 1) % signs.length] };
}
