import { every, filter, flatMap, fromPairs, includes, isEmpty, map, reduce } from "lodash-es";
import { InverseMap, isInjective, preimage, Table, unreached } from "./inverse-map";

/** One trip A → B → A: sign x, its spelling f(x), and what g makes of it. */
export interface LeftTrip {
  readonly x: string;
  readonly y: string | undefined;
  readonly back: string | undefined;
  readonly isOk: boolean;
}

/** One trip B → A → B: spelling y, its sign g(y), and what f makes of it. */
export interface RightTrip {
  readonly y: string;
  readonly x: string | undefined;
  readonly back: string | undefined;
  readonly isOk: boolean;
}

/** g(f(x)) for every sign: g is a left inverse when every trip comes home. */
export const leftTrips = ({ signs, forward }: InverseMap, secondTable: Table): LeftTrip[] => {
  const createLeftTrip = (x: string) => {
    const y = forward[x];
    const back = y === undefined ? undefined : secondTable[y];
    return { x, y, back, isOk: back === x };
  };
  return map(signs, createLeftTrip);
};

/** f(g(y)) for every spelling: g is a right inverse when every trip comes home. */
export const rightTrips = ({ spellings, forward }: InverseMap, secondTable: Table): RightTrip[] => {
  const createRightTrip = (y: string) => {
    const x = secondTable[y];
    const back = x === undefined ? undefined : forward[x];
    return { y, x, back, isOk: back === y };
  };
  return map(spellings, createRightTrip);
};

/** Spellings g gives no sign yet: while there is one, g is not a function B → A. */
export const missingBack = ({ spellings, signs }: InverseMap, table: Table) => {
  const isMissingSign = (y: string) => !includes(signs, table[y]);
  return filter(spellings, isMissingSign);
};

/** Everything the bench reports about a pair (f, g). */
export interface PairReport {
  readonly isComplete: boolean;
  readonly missing: string[];
  readonly left: LeftTrip[];
  readonly right: RightTrip[];
  readonly isLeft: boolean;
  readonly isRight: boolean;
  readonly isInverse: boolean;
}

export function judgePair(map: InverseMap, table: Table): PairReport {
  const missing = missingBack(map, table);
  const left = leftTrips(map, table);
  const right = rightTrips(map, table);
  const isComplete = isEmpty(missing);
  const isLeft = isComplete && every(left, "isOk");
  const isRight = isComplete && every(right, "isOk");
  return { isComplete, missing, left, right, isLeft, isRight, isInverse: isLeft && isRight };
}

/**
 * The left inverse of the proof: a reached spelling goes back to its only sign,
 * an unreached one to the default sign `a`. (A left inverse only when f is injective.)
 */
export const leftFromProof = (otherMap: InverseMap, defaultSign: string): Table => {
  const sendBackToSign = (y: string): [string, string] => [y, preimage(otherMap, y)[0] ?? defaultSign];
  return fromPairs(map(otherMap.spellings, sendBackToSign));
};

/** The right inverse of the proof: each spelling picks one of its signs (`pick[y]`-th, wrapping). */
export const rightFromChoice = (map: InverseMap, pick: Record<string, number> = {}): Table => {
  const pickSignForSpelling = (y: string): [string, string][] => {
    const signs = preimage(map, y);
    return isEmpty(signs) ? [] : [[y, signs[(pick[y] ?? 0) % signs.length]]];
  };
  return fromPairs(flatMap(map.spellings, pickSignForSpelling));
};

interface MixedRadix {
  readonly picks: Record<string, number>;
  readonly radix: number;
}

/** The k-th way to pick one sign for every spelling (mixed radix over the preimage sizes). */
export const choiceAt = (map: InverseMap, choiceNumber: number): Record<string, number> => {
  const accumulateChoiceDigit = ({ picks, radix }: MixedRadix, y: string) => {
    const preimageCount = Math.max(1, preimage(map, y).length);
    return { picks: { ...picks, [y]: Math.floor(choiceNumber / radix) % preimageCount }, radix: radix * preimageCount };
  };
  return reduce<string, MixedRadix>(map.spellings, accumulateChoiceDigit, { picks: {}, radix: 1 }).picks;
};

/** How many left inverses f has: |A|^(unreached) when f is injective and A ≠ ∅, else none. */
export const countLeft = (map: InverseMap) =>
  isInjective(map) && !isEmpty(map.signs) ? map.signs.length ** unreached(map).length : 0;

/** How many right inverses f has: the product of the preimage sizes (0 once a spelling is unreached). */
export const countRight = (map: InverseMap) => {
  const multiplySignCount = (total: number, y: string) => total * preimage(map, y).length;
  return reduce(map.spellings, multiplySignCount, 1);
};
