"use client";

import { useState } from "react";
import { find, takeRight } from "lodash-es";
import type { RatBlendConfig } from "@/data/schema/rationals-lab";
import { addPairs, embed, leq, mulPairs, positiveBelow, scaled, subPairs, type RatPair } from "./rat-math";

export type RatBlendTab = "ops" | "embed";
export type RatSide = "first" | "second";

/** One side of the calculator: a class and the factor k of its representative ⟨ka, kb⟩. */
interface SidePick {
  readonly classId: string;
  readonly k: number;
}

/** One try with particular representatives, kept to show that the result's class never moves. */
export interface RatTry {
  readonly r: RatPair;
  readonly s: RatPair;
  readonly sum: RatPair;
  readonly product: RatPair;
}

const HISTORY = 4;

/** Everything the blend calculator shows for representatives r and s. */
export function blendOf(r: RatPair, s: RatPair) {
  const diff = subPairs(s, r);
  return { r, s, sum: addPairs(r, s), product: mulPairs(r, s), diff, flipped: positiveBelow(diff), isLeq: leq(r, s) };
}

/** The calculator's state: the tab, both sides, the history of tries, and the integers of the embedding tab. */
export function useRatBlend(config: RatBlendConfig) {
  const [tab, setTab] = useState<RatBlendTab>("ops");
  const [sides, setSides] = useState<Record<RatSide, SidePick>>({
    first: { classId: config.classes[0]?.id ?? "", k: 1 },
    second: { classId: config.classes[1]?.id ?? config.classes[0]?.id ?? "", k: 1 },
  });
  const pairOf = ({ classId, k }: SidePick) => scaled(find(config.classes, { id: classId })?.pair ?? { a: 0, b: 1 }, k);
  const tryOf = ({ first, second }: Record<RatSide, SidePick>): RatTry => {
    const b = blendOf(pairOf(first), pairOf(second));
    return { r: b.r, s: b.s, sum: b.sum, product: b.product };
  };
  const [history, setHistory] = useState<RatTry[]>(() => [tryOf(sides)]);
  const [ints, setInts] = useState({ i: config.integers[0] ?? 0, j: config.integers[1] ?? 0 });

  const update = (side: RatSide, change: Partial<SidePick>) => {
    const next = { ...sides, [side]: { ...sides[side], ...change } };
    const hasSameClasses = next.first.classId === sides.first.classId && next.second.classId === sides.second.classId;
    setSides(next);
    setHistory((h) => (hasSameClasses ? takeRight([...h, tryOf(next)], HISTORY) : [tryOf(next)]));
  };
  const chooseClass = (side: RatSide, classId: string) => update(side, { classId, k: 1 });
  const chooseFactor = (side: RatSide, k: number) => update(side, { k });
  const clearHistory = () => setHistory([tryOf(sides)]);
  const chooseInt = (which: "i" | "j", v: number) => setInts((s) => ({ ...s, [which]: v }));

  const blend = blendOf(pairOf(sides.first), pairOf(sides.second));
  const embedded = { ri: embed(ints.i), rj: embed(ints.j) };
  const embedBlend = blendOf(embedded.ri, embedded.rj);

  return { tab, setTab, sides, blend, history, ints, embedded, embedBlend, chooseClass, chooseFactor, clearHistory, chooseInt };
}

export type RatBlend = ReturnType<typeof useRatBlend>;
