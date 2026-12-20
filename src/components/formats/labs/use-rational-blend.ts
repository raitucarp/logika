"use client";

import { useState } from "react";
import { find, takeRight } from "lodash-es";
import type { RationalBlendConfiguration } from "@/data/schema/rationals-lab";
import {
  addPairs,
  embed,
  lessOrEqual,
  multiplyPairs,
  positiveBelow,
  scaled,
  subPairs,
  type RationalPair,
} from "./rational-math";

interface Current {
  first: number;
  second: number;
}

export type RationalBlendTab = "ops" | "embed";
export type RationalSide = "first" | "second";

/** One side of the calculator: a class and the factor k of its representative ⟨ka, kb⟩. */
interface SidePick {
  readonly classId: string;
  readonly multiplier: number;
}

/** One try with particular representatives, kept to show that the result's class never moves. */
export interface RationalTry {
  readonly firstPair: RationalPair;
  readonly secondPair: RationalPair;
  readonly sum: RationalPair;
  readonly product: RationalPair;
}

const HISTORY = 4;

/** Everything the blend calculator shows for representatives r and s. */
export function blendOf(firstPair: RationalPair, secondPair: RationalPair) {
  const difference = subPairs(secondPair, firstPair);
  return {
    firstPair,
    secondPair,
    sum: addPairs(firstPair, secondPair),
    product: multiplyPairs(firstPair, secondPair),
    difference,
    flipped: positiveBelow(difference),
    isLessOrEqual: lessOrEqual(firstPair, secondPair),
  };
}

/** The calculator's state: the tab, both sides, the history of tries, and the integers of the embedding tab. */
export function useRationalBlend(configuration: RationalBlendConfiguration) {
  const [tab, setTab] = useState<RationalBlendTab>("ops");
  const [sides, setSides] = useState<Record<RationalSide, SidePick>>({
    first: { classId: configuration.classes[0]?.id ?? "", multiplier: 1 },
    second: { classId: configuration.classes[1]?.id ?? configuration.classes[0]?.id ?? "", multiplier: 1 },
  });
  const pairOf = ({ classId, multiplier }: SidePick) =>
    scaled(find(configuration.classes, { id: classId })?.pair ?? { numerator: 0, denominator: 1 }, multiplier);
  const tryOf = ({ first, second }: Record<RationalSide, SidePick>): RationalTry => {
    const blend = blendOf(pairOf(first), pairOf(second));
    return { firstPair: blend.firstPair, secondPair: blend.secondPair, sum: blend.sum, product: blend.product };
  };
  const createInitialHistory = () => [tryOf(sides)];
  const [history, setHistory] = useState<RationalTry[]>(createInitialHistory);
  const [ints, setInts] = useState({ first: configuration.integers[0] ?? 0, second: configuration.integers[1] ?? 0 });

  const update = (side: RationalSide, change: Partial<SidePick>) => {
    const next = { ...sides, [side]: { ...sides[side], ...change } };
    const hasSameClasses = next.first.classId === sides.first.classId && next.second.classId === sides.second.classId;
    setSides(next);
    const updateHistory = (current: RationalTry[]) =>
      hasSameClasses ? takeRight([...current, tryOf(next)], HISTORY) : [tryOf(next)];
    setHistory(updateHistory);
  };
  const chooseClass = (side: RationalSide, classId: string) => update(side, { classId, multiplier: 1 });
  const chooseFactor = (side: RationalSide, multiplier: number) => update(side, { multiplier });
  const clearHistory = () => setHistory([tryOf(sides)]);
  const chooseInteger = (side: RationalSide, integer: number) => {
    const updateInts = (current: Current) => ({ ...current, [side]: integer });
    return setInts(updateInts);
  };

  const blend = blendOf(pairOf(sides.first), pairOf(sides.second));
  const embedded = { first: embed(ints.first), second: embed(ints.second) };
  const embedBlend = blendOf(embedded.first, embedded.second);

  return {
    tab,
    setTab,
    sides,
    blend,
    history,
    ints,
    embedded,
    embedBlend,
    chooseClass,
    chooseFactor,
    clearHistory,
    chooseInteger,
  };
}

export type RationalBlend = ReturnType<typeof useRationalBlend>;
