import { join, map } from "lodash-es";
import type { RatNotation } from "@/data/schema/rationals-lab";
import { fill } from "./inv-math";
import { simplest, writeNum, type RatPair } from "./rat-math";

const slots = ({ a, b }: RatPair) => ({ a: writeNum(a), b: writeNum(b) });

/** Writers of pairs, classes and fractions in the topic's notation (KaTeX inside `$…$`, plain on the stage). */
export function ratWriters(n: RatNotation) {
  const pair = (p: RatPair) => fill(n.pair, slots(p));
  const cls = (p: RatPair) => fill(n.cls, slots(p));
  const frac = (p: RatPair) => fill(n.frac, slots(p));
  /** A class by its simplest member: an integer shows as itself, any other as a fraction. */
  const value = (p: RatPair) => {
    const s = simplest(p);
    return s.b === 1 ? writeNum(s.a) : frac(s);
  };
  const stagePair = (p: RatPair) => fill(n.stagePair, slots(p));
  const stageValue = (p: RatPair) => {
    const s = simplest(p);
    return s.b === 1 ? writeNum(s.a) : fill(n.stageFrac, slots(s));
  };
  const pairs = (list: RatPair[]) => join(map(list, pair), ", ");
  return { pair, cls, frac, value, stagePair, stageValue, pairs };
}

export type RatWriters = ReturnType<typeof ratWriters>;

/** Wraps KaTeX in `$…$` for RichMathText. */
export const tex = (s: string) => `$${s}$`;
