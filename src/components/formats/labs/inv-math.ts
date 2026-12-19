import { every, filter, find, flatMap, fromPairs, includes, isEmpty, map, reduce, replace, size, toPairs } from "lodash-es";
import type { InvArrow, InvMember, InvTable } from "@/data/schema/inverses-lab";

/** A (possibly partial) table: key ↦ value. f maps signs to spellings, g maps spellings back to signs. */
export type Table = Record<string, string>;

/** A table f from `signs` to `spellings`. */
export interface InvMap {
  readonly signs: string[];
  readonly spellings: string[];
  readonly f: Table;
}

/** Arrows as a table, keeping only arrows whose tail lies in `from`. */
export const toTable = (from: string[], arrows: InvArrow[] = []): Table =>
  fromPairs(map(filter(arrows, (a) => includes(from, a.from)), ({ from, to }) => [from, to]));

/** The forward map of a JSON table. */
export const mapOf = ({ signs, spellings, forth }: InvTable): InvMap => ({ signs, spellings, f: toTable(signs, forth) });

/** Signs sent to spelling y (the preimage of y), in order. */
export const preimage = ({ signs, f }: InvMap, y: string) => filter(signs, (x) => f[x] === y);

/** Spellings no sign is sent to (witnesses against surjectivity). */
export const unreached = (m: InvMap) => filter(m.spellings, (y) => isEmpty(preimage(m, y)));

/** Spellings reached by two or more signs (witnesses against injectivity). */
export const crowded = (m: InvMap) => filter(m.spellings, (y) => size(preimage(m, y)) > 1);

export const isInjective = (m: InvMap) => isEmpty(crowded(m));
export const isSurjective = (m: InvMap) => isEmpty(unreached(m));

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
export const leftTrips = ({ signs, f }: InvMap, g: Table): LeftTrip[] =>
  map(signs, (x) => {
    const y = f[x];
    const back = y === undefined ? undefined : g[y];
    return { x, y, back, isOk: back === x };
  });

/** f(g(y)) for every spelling: g is a right inverse when every trip comes home. */
export const rightTrips = ({ spellings, f }: InvMap, g: Table): RightTrip[] =>
  map(spellings, (y) => {
    const x = g[y];
    const back = x === undefined ? undefined : f[x];
    return { y, x, back, isOk: back === y };
  });

/** Spellings g gives no sign yet: while there is one, g is not a function B → A. */
export const missingBack = ({ spellings, signs }: InvMap, g: Table) => filter(spellings, (y) => !includes(signs, g[y]));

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

export function judgePair(m: InvMap, g: Table): PairReport {
  const missing = missingBack(m, g);
  const left = leftTrips(m, g);
  const right = rightTrips(m, g);
  const isComplete = isEmpty(missing);
  const isLeft = isComplete && every(left, "isOk");
  const isRight = isComplete && every(right, "isOk");
  return { isComplete, missing, left, right, isLeft, isRight, isInverse: isLeft && isRight };
}

/**
 * The left inverse of the proof: a reached spelling goes back to its only sign,
 * an unreached one to the default sign `a`. (A left inverse only when f is injective.)
 */
export const leftFromProof = (m: InvMap, a: string): Table =>
  fromPairs(map(m.spellings, (y) => [y, preimage(m, y)[0] ?? a]));

/** The right inverse of the proof: each spelling picks one of its signs (`pick[y]`-th, wrapping). */
export const rightFromChoice = (m: InvMap, pick: Record<string, number> = {}): Table =>
  fromPairs(
    flatMap(m.spellings, (y): [string, string][] => {
      const signs = preimage(m, y);
      return isEmpty(signs) ? [] : [[y, signs[(pick[y] ?? 0) % signs.length]]];
    })
  );

interface MixedRadix {
  readonly picks: Record<string, number>;
  readonly radix: number;
}

/** The k-th way to pick one sign for every spelling (mixed radix over the preimage sizes). */
export const choiceAt = (m: InvMap, k: number): Record<string, number> =>
  reduce<string, MixedRadix>(
    m.spellings,
    ({ picks, radix }, y) => {
      const n = Math.max(1, preimage(m, y).length);
      return { picks: { ...picks, [y]: Math.floor(k / radix) % n }, radix: radix * n };
    },
    { picks: {}, radix: 1 }
  ).picks;

/** How many left inverses f has: |A|^(unreached) when f is injective and A ≠ ∅, else none. */
export const countLeft = (m: InvMap) =>
  isInjective(m) && !isEmpty(m.signs) ? m.signs.length ** unreached(m).length : 0;

/** How many right inverses f has: the product of the preimage sizes (0 once a spelling is unreached). */
export const countRight = (m: InvMap) => reduce(m.spellings, (n, y) => n * preimage(m, y).length, 1);

/** Fills `{{slot}}` placeholders of a template. */
export const fill = (template: string, slots: Record<string, string | number>) =>
  reduce(toPairs(slots), (acc, [k, v]) => replace(acc, new RegExp(`\\{\\{${k}\\}\\}`, "g"), String(v)), template);

/** Name of a member, falling back to its key. */
export const nameOf = (members: InvMember[], id: string | undefined) =>
  id === undefined ? "?" : (find(members, { id })?.name ?? id);

/** KaTeX of a member: its own `tex`, else the key set upright. */
export const texOf = (members: InvMember[], id: string | undefined) =>
  id === undefined ? "?" : (find(members, { id })?.tex ?? `\\text{${id}}`);

/** KaTeX of a finite set of members. */
export const setTexOf = (members: InvMember[], ids: string[]) =>
  isEmpty(ids) ? "\\emptyset" : `\\{${map(ids, (id) => texOf(members, id)).join(", ")}\\}`;
