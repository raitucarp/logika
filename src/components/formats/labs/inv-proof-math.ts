import { indexOf, map } from "lodash-es";
import type { InvMap, Table } from "./inv-math";

/** The five lines of the proof that a left inverse g and a right inverse h agree at y. */
export type ChainKey = "pick" | "right" | "rewrite" | "left" | "conclude";
export const CHAIN_KEYS: ChainKey[] = ["pick", "right", "rewrite", "left", "conclude"];

/** The values the chain talks about, for one spelling y. */
export interface ChainFacts {
  y: string;
  /** h(y) */
  x: string | undefined;
  /** f(h(y)) */
  fx: string | undefined;
  /** g(f(h(y))) */
  gfx: string | undefined;
  /** g(y) */
  gy: string | undefined;
}

export interface ChainStep {
  key: ChainKey;
  ok: boolean;
}

export function chainFacts(m: InvMap, g: Table, h: Table, y: string): ChainFacts {
  const x = h[y];
  const fx = x === undefined ? undefined : m.f[x];
  const gfx = fx === undefined ? undefined : g[fx];
  return { y, x, fx, gfx, gy: g[y] };
}

/**
 * Which lines really hold at y: h(y) is some sign; f(h(y)) = y (h is a right inverse here);
 * g(y) = g(f(h(y))); g(f(h(y))) = h(y) (g is a left inverse at h(y)); so g(y) = h(y).
 */
export function chainSteps(c: ChainFacts): ChainStep[] {
  const ok: Record<ChainKey, boolean> = {
    pick: c.x !== undefined,
    right: c.fx === c.y,
    rewrite: c.gy !== undefined && c.gy === c.gfx,
    left: c.x !== undefined && c.gfx === c.x,
    conclude: c.x !== undefined && c.gy === c.x,
  };
  return map(CHAIN_KEYS, (key) => ({ key, ok: ok[key] }));
}

/** Daeng Mappe changes his sheet at y to the next sign of A (wrapping round). */
export function cycleAt(signs: string[], h: Table, y: string): Table {
  const at = indexOf(signs, h[y]);
  return { ...h, [y]: signs[(at + 1) % signs.length] };
}
